import React, { useState, useRef } from 'react';
import {
  Check,
  ChevronRight,
  Sparkles,
  Link,
  UploadCloud,
  FileText,
  Users,
  Webhook,
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  Brain,
  Zap,
  Lock,
  Globe,
  Settings,
  HelpCircle,
  X,
  Search,
  CheckSquare,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { ImportMethod, LookalikeList, CSVFieldMapping, Campaign } from '../types';
import {
  MOCK_SENDER_PROFILES,
  INITIAL_LOOKALIKE_LISTS,
  MOCK_FIELD_MAPPINGS,
  MOCK_UNMAPPED_FIELDS
} from '../mockData';

interface CampaignWizardProps {
  onCancel: () => void;
  onLaunch: (newCampaign: Campaign) => void;
  campaignToEdit?: Campaign | null;
}

export default function CampaignWizard({ onCancel, onLaunch, campaignToEdit }: CampaignWizardProps) {
  // Mode selection modal state (Open by default at start of creator)
  const [showModeModal, setShowModeModal] = useState(!campaignToEdit);
  const [workflowMode, setWorkflowMode] = useState<'advanced' | 'standard'>('advanced');

  // Wizard steps: 0 = Define Target Audience, 1 = Sender Profiles, 2 = Settings, 3 = Stats (Launch)
  const [step, setStep] = useState(campaignToEdit ? 2 : 0);

  // Step 1: Define Target Audience States
  const [importMethod, setImportMethod] = useState<ImportMethod>('lookalike-audience');
  
  // LinkedIn Search state
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [linkedinValidated, setLinkedinValidated] = useState(false);
  const [isValidatingUrl, setIsValidatingUrl] = useState(false);

  // CSV upload state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvFileName, setCsvFileName] = useState('');
  const [csvStep, setCsvStep] = useState<1 | 2>(1); // 1 = Dropzone, 2 = Property Mapping
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic CSV state
  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({});
  const [isParsing, setIsParsing] = useState(false);
  const [unmappedSearchQuery, setUnmappedSearchQuery] = useState('');

  const TARGET_FIELDS = [
    { key: 'Full name', label: 'Full Name', required: true, desc: 'Used for greeting and lookup' },
    { key: 'Email Address', label: 'Email Address', required: false, desc: 'For sending email sequence' },
    { key: 'LinkedIn Profile URL', label: 'LinkedIn Profile URL', required: false, desc: 'For LinkedIn automation' },
    { key: 'Company Name', label: 'Company Name', required: false, desc: 'For company mention' },
    { key: 'Position', label: 'Position / Title', required: false, desc: 'For role-based context' },
    { key: 'Headline', label: 'Headline', required: false, desc: 'For profile search context' }
  ];

  const handleCSVParse = (file: File) => {
    setIsParsing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split(/\r?\n/);
        if (lines.length === 0 || !lines[0].trim()) {
          alert("The CSV file seems to be empty.");
          setIsParsing(false);
          return;
        }

        // CSV parsing helper with quote handling
        const parseLine = (line: string) => {
          const result = [];
          let cur = '';
          let inQuote = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              inQuote = !inQuote;
            } else if (char === ',' && !inQuote) {
              result.push(cur.trim());
              cur = '';
            } else {
              cur += char;
            }
          }
          result.push(cur.trim());
          // Remove wrapping quotes and spaces
          return result.map(v => {
            let s = v.trim();
            if (s.startsWith('"') && s.endsWith('"')) {
              s = s.slice(1, -1).trim();
            }
            return s;
          });
        };

        const headers = parseLine(lines[0]).filter(Boolean);
        if (headers.length === 0) {
          alert("Could not detect headers in the CSV file.");
          setIsParsing(false);
          return;
        }

        const rows: Record<string, string>[] = [];
        for (let i = 1; i < lines.length; i++) {
          const lineText = lines[i].trim();
          if (!lineText) continue;
          const values = parseLine(lines[i]);
          const row: Record<string, string> = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          rows.push(row);
        }

        setParsedHeaders(headers);
        setParsedRows(rows);
        setCsvFile(file);
        setCsvFileName(file.name);

        // Perform smart automatic header mapping
        const autoMappings: Record<string, string> = {};
        TARGET_FIELDS.forEach(target => {
          const lowerTarget = target.key.toLowerCase();
          const match = headers.find(h => {
            const lowerHeader = h.toLowerCase();
            return lowerHeader === lowerTarget ||
                   lowerHeader.includes(lowerTarget) ||
                   lowerTarget.includes(lowerHeader) ||
                   (lowerTarget === 'full name' && (lowerHeader === 'name' || lowerHeader === 'full_name' || lowerHeader === 'first_name' || lowerHeader === 'firstname' || lowerHeader === 'fullname')) ||
                   (lowerTarget === 'email address' && (lowerHeader === 'email' || lowerHeader === 'mail' || lowerHeader === 'email_address' || lowerHeader === 'emailaddress')) ||
                   (lowerTarget === 'linkedin profile url' && (lowerHeader === 'linkedin' || lowerHeader === 'profile' || lowerHeader === 'linkedin url' || lowerHeader === 'url' || lowerHeader === 'link' || lowerHeader === 'linkedin_url')) ||
                   (lowerTarget === 'company name' && (lowerHeader === 'company' || lowerHeader === 'employer' || lowerHeader === 'organization' || lowerHeader === 'company_name' || lowerHeader === 'companyname')) ||
                   (lowerTarget === 'position' && (lowerHeader === 'title' || lowerHeader === 'job' || lowerHeader === 'role' || lowerHeader === 'job_title' || lowerHeader === 'jobtitle')) ||
                   (lowerTarget === 'headline' && (lowerHeader === 'summary' || lowerHeader === 'bio' || lowerHeader === 'headline'));
          });
          if (match) {
            autoMappings[target.key] = match;
          } else {
            autoMappings[target.key] = 'Ignore field';
          }
        });

        setFieldMappings(autoMappings);
        setCsvStep(2); // advance to mapping step
      } catch (err) {
        console.error("Error parsing CSV:", err);
        alert("Failed to parse the CSV file. Please make sure it is a valid CSV.");
      } finally {
        setIsParsing(false);
      }
    };
    reader.readAsText(file);
  };

  const SAMPLE_CSV_CONTENT = `Full Name,Email,LinkedIn URL,Company,Position,Headline
Edgar Jones,edgar@example.com,https://linkedin.com/in/edgarjones,OutreachFlow,CEO,Building advanced outreach tools
Jane Doe,jane@example.com,https://linkedin.com/in/janedoe,Acme Inc,Growth Lead,Scaling outreach campaigns
Aman Sharma,aman@example.com,https://linkedin.com/in/amansharma,TechCorp,Co-Founder,Empowering remote team productivity
Suresh Kumar,suresh@example.com,https://linkedin.com/in/suresh,SaaSify,Sales VP,Driving enterprise growth pipelines`;

  const downloadSampleCSV = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "sample_linkedin_prospects.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const loadSampleCSVData = () => {
    const file = new File([SAMPLE_CSV_CONTENT], "sample_linkedin_prospects.csv", { type: "text/csv" });
    handleCSVParse(file);
  };

  // Lookalikes selection modal states
  const [showLookalikeModal, setShowLookalikeModal] = useState(false);
  const [lookalikeLists, setLookalikeLists] = useState<LookalikeList[]>(INITIAL_LOOKALIKE_LISTS);
  const [isEmptyLookalikeState, setIsEmptyLookalikeState] = useState(false);

  // Step 2: Sender Profiles States
  const [senderTab, setSenderTab] = useState<'linkedin' | 'email'>('linkedin');
  const [selectedSenders, setSelectedSenders] = useState<string[]>(['s1']); // Edgar Jones selected by default
  const [showAddSenderModal, setShowAddSenderModal] = useState(false);

  // Step 3: Campaign Settings States
  const [campaignName, setCampaignName] = useState(campaignToEdit ? campaignToEdit.name : 'New Outreach Campaign');
  const [sendingWindow, setSendingWindow] = useState('USA Outreach Time');
  const [activeDays, setActiveDays] = useState({
    MON: true,
    TUE: true,
    WED: true,
    THU: true,
    FRI: false,
    SAT: true,
    SUN: false,
  });
  const [timeRange, setTimeRange] = useState('11:30 AM - 04:00 PM');
  const [timezone, setTimezone] = useState('USA Timezone');
  
  // AI Assist
  const [autoMessage, setAutoMessage] = useState(false);
  const [autoHandle, setAutoHandle] = useState(false);
  const [followupCount, setFollowupCount] = useState(2);

  // Zapier checkbox trigger
  const [triggerZapier, setTriggerZapier] = useState(true);
  const [zapierEvents, setZapierEvents] = useState({
    response: true,
    sent: false,
    accepted: false,
    withdrawn: false,
    followup: false,
  });

  // Steps breadcrumbs
  const stepsDef = [
    { num: 0, label: 'Define Target Audience', icon: Users },
    { num: 1, label: 'Sender Profiles', icon: Link },
    { num: 2, label: 'Settings', icon: Settings },
    { num: 3, label: 'Stats', icon: CheckSquare },
  ];

  // CSV Drag and drop events
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleCSVParse(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleCSVParse(e.target.files[0]);
    }
  };

  const validateLinkedinUrl = () => {
    if (!linkedinUrl.includes('linkedin.com/')) {
      alert('Please enter a valid LinkedIn URL');
      return;
    }
    setIsValidatingUrl(true);
    setTimeout(() => {
      setIsValidatingUrl(false);
      setLinkedinValidated(true);
    }, 1000);
  };

  const toggleDay = (day: keyof typeof activeDays) => {
    setActiveDays({
      ...activeDays,
      [day]: !activeDays[day],
    });
  };

  const triggerLaunch = () => {
    // Generate a high quality campaign object based on inputs
    const newCampaign: Campaign = {
      id: campaignToEdit ? campaignToEdit.id : Math.random().toString(36).substr(2, 9),
      name: campaignName,
      status: campaignToEdit ? campaignToEdit.status : 'Running',
      createdAt: campaignToEdit ? campaignToEdit.createdAt : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      channels: campaignToEdit ? campaignToEdit.channels : ['LinkedIn', 'Email'],
      crmStatus: campaignToEdit ? campaignToEdit.crmStatus : 'Synced',
      crmLastSynced: campaignToEdit ? campaignToEdit.crmLastSynced : 'Just now',
      invitesSent: campaignToEdit ? campaignToEdit.invitesSent : (importMethod === 'upload-csv' && parsedRows.length > 0 ? parsedRows.length : 74),
      invitesAcceptedRate: campaignToEdit ? campaignToEdit.invitesAcceptedRate : 49,
      repliesReceived: campaignToEdit ? campaignToEdit.repliesReceived : 32,
      replyRate: campaignToEdit ? campaignToEdit.replyRate : 44,
      emailSent: campaignToEdit ? campaignToEdit.emailSent : 120,
      emailOpenedRate: campaignToEdit ? campaignToEdit.emailOpenedRate : 79,
      dailyLimit: campaignToEdit ? campaignToEdit.dailyLimit : '40 invites/day',
      senders: campaignToEdit ? campaignToEdit.senders : [
        {
          name: 'Edgar Jones',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=faces',
        },
      ],
    };
    onLaunch(newCampaign);
  };

  const handleNextStep = () => {
    if (step === 0) {
      if (importMethod === 'linkedin-search' && !linkedinValidated) {
        alert('Please validate your LinkedIn Search URL first.');
        return;
      }
      if (importMethod === 'upload-csv') {
        if (csvStep === 1) {
          alert('Please upload a CSV file.');
          return;
        }
        // Verify required field: Full Name
        const fullNameMapping = fieldMappings['Full name'];
        if (!fullNameMapping || fullNameMapping === 'Ignore field') {
          alert('Please map the required field "Full Name" to a CSV column.');
          return;
        }
      }
      setStep(1);
    } else if (step === 1) {
      if (selectedSenders.length === 0) {
        alert('Please select at least one sender profile.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workflow Mode Selector Modal Overlaid */}
      {showModeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b pb-4 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Select Workflow Mode</h3>
                <p className="text-xs font-semibold text-slate-400">Choose how you want your campaign to behave</p>
              </div>
              <button
                onClick={onCancel}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-4">
              {/* Mode 1: Advanced Workflow */}
              <label
                onClick={() => setWorkflowMode('advanced')}
                className={`relative flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  workflowMode === 'advanced'
                    ? 'border-campaign-blue bg-blue-50/20 dark:border-campaign-blue dark:bg-campaign-blue/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="workflow"
                  checked={workflowMode === 'advanced'}
                  onChange={() => {}}
                  className="mt-1.5 h-4 w-4 text-campaign-blue focus:ring-campaign-blue"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-800 dark:text-slate-100">Advanced Workflow</span>
                    <span className="rounded bg-green-50 px-1.5 py-0.5 text-[9px] font-bold text-green-600 dark:bg-green-950/30 dark:text-green-400">
                      Recommended
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Best for high-volume outreach</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1">● Conditional logic</span>
                    <span className="flex items-center gap-1">● Multiple paths</span>
                    <span className="flex items-center gap-1">● More control</span>
                  </div>
                </div>
                {/* Advanced Visual Mock */}
                <div className="hidden sm:block shrink-0 rounded-xl border border-slate-100 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-col gap-1 w-14">
                    <div className="h-3 rounded bg-slate-100 dark:bg-slate-800 w-10" />
                    <div className="flex gap-1">
                      <div className="h-2 rounded bg-blue-100 dark:bg-blue-900 w-6" />
                      <div className="h-2 rounded bg-green-100 dark:bg-green-900 w-6" />
                    </div>
                  </div>
                </div>
              </label>

              {/* Mode 2: Standard Workflow */}
              <label
                onClick={() => setWorkflowMode('standard')}
                className={`relative flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  workflowMode === 'standard'
                    ? 'border-campaign-blue bg-blue-50/20 dark:border-campaign-blue dark:bg-campaign-blue/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="workflow"
                  checked={workflowMode === 'standard'}
                  onChange={() => {}}
                  className="mt-1.5 h-4 w-4 text-campaign-blue focus:ring-campaign-blue"
                />
                <div className="flex-1">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">Standard Workflow</span>
                  <p className="mt-1 text-xs text-slate-400">Best for beginners</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1">● Linear steps</span>
                    <span className="flex items-center gap-1">● No conditions</span>
                    <span className="flex items-center gap-1">● Easy Setup</span>
                  </div>
                </div>
                {/* Standard Visual Mock */}
                <div className="hidden sm:block shrink-0 rounded-xl border border-slate-100 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-col gap-1 w-14">
                    <div className="h-3 rounded bg-slate-100 dark:bg-slate-800 w-12" />
                    <div className="h-2 rounded bg-slate-50 dark:bg-slate-900 w-8" />
                  </div>
                </div>
              </label>
            </div>

            <div className="mt-8 flex justify-end gap-3 border-t pt-4 dark:border-slate-800">
              <button
                onClick={onCancel}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              >
                Close
              </button>
              <button
                onClick={() => setShowModeModal(false)}
                className="rounded-xl bg-campaign-blue px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lookalike Selection Modal */}
      {showLookalikeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b pb-4 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Lookalikes</h3>
                <p className="text-xs font-semibold text-slate-400">Select a lookalike list for this campaign</p>
              </div>
              <button
                onClick={() => setShowLookalikeModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isEmptyLookalikeState ? (
              /* If list doesn't exist empty state mockup (Image 8) */
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-campaign-blue dark:bg-slate-800 dark:text-slate-400">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">You don't have any leads</h4>
                <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto">
                  Create a lead list to start running campaigns
                </p>
                <button
                  onClick={() => {
                    setIsEmptyLookalikeState(false);
                    setLookalikeLists(INITIAL_LOOKALIKE_LISTS);
                  }}
                  className="mt-5 rounded-xl bg-campaign-blue px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-campaign-blue-hover"
                >
                  Create a List
                </button>
              </div>
            ) : (
              /* Lookalike Selection Panel Mockup (Image 7) */
              <div className="mt-6 space-y-4">
                <div className="space-y-2.5">
                  {lookalikeLists.map((list) => (
                    <div
                      key={list.id}
                      onClick={() => {
                        setLookalikeLists(
                          lookalikeLists.map((l) =>
                            l.id === list.id ? { ...l, checked: !l.checked } : l
                          )
                        );
                      }}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/30 ${
                        list.checked
                          ? 'border-campaign-blue bg-blue-50/10 dark:border-campaign-blue dark:bg-campaign-blue/5'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={list.checked}
                          onChange={() => {}} // Swallowed, handled on parent div click
                          className="h-4 w-4 rounded border-slate-300 text-campaign-blue focus:ring-campaign-blue"
                        />
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{list.name}</span>
                          <span className="text-xs text-slate-400">({list.count}+ Users in the List)</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setIsEmptyLookalikeState(true)}
                    className="text-xs font-bold text-campaign-blue hover:underline"
                  >
                    Clear All lists (Go Empty state)
                  </button>
                  <button
                    onClick={() => {
                      // Add new lookalike option
                      const name = prompt('Enter new Lookalike List name:');
                      if (name) {
                        setLookalikeLists([
                          ...lookalikeLists,
                          { id: Math.random().toString(), name, count: 1200, checked: true },
                        ]);
                      }
                    }}
                    className="text-xs font-bold text-campaign-blue hover:underline"
                  >
                    + Add New
                  </button>
                </div>

                <div className="mt-8 flex justify-end gap-3 border-t pt-4 dark:border-slate-800">
                  <button
                    onClick={() => setShowLookalikeModal(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setShowLookalikeModal(false)}
                    className="rounded-xl bg-campaign-blue px-5 py-2 text-xs font-bold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover"
                  >
                    Select List
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Creation Card */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        
        {/* Step Wizard Header Navigation Bar */}
        <div className="mb-8 border-b pb-6 dark:border-slate-800">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Steps Visuals */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {stepsDef.map((s, idx) => {
                const Icon = s.icon;
                const isActive = step === s.num;
                const isCompleted = step > s.num;
                return (
                  <React.Fragment key={s.num}>
                    {idx > 0 && <ChevronRight className="h-4 w-4 text-slate-300" />}
                    <div
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 transition-all ${
                        isActive
                          ? 'bg-campaign-blue text-white font-bold shadow-md shadow-brand-100 dark:shadow-none'
                          : isCompleted
                          ? 'bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400 font-bold'
                          : 'bg-slate-50 text-slate-400 dark:bg-slate-800/50 dark:text-slate-500'
                      }`}
                    >
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-lg text-[10px] font-bold ${
                          isActive
                            ? 'bg-white text-campaign-blue'
                            : isCompleted
                            ? 'bg-green-600 text-white'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-700'
                        }`}
                      >
                        {isCompleted ? '✓' : s.num + 1}
                      </div>
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{s.label}</span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Cancel Button */}
            <button
              onClick={onCancel}
              className="self-end md:self-auto rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
            >
              Cancel Creation
            </button>
          </div>
        </div>

        {/* ================= STEP 1: DEFINE TARGET AUDIENCE ================= */}
        {step === 0 && (
          <div className="space-y-6">
            {/* Choose Import Method Card Header */}
            <div className="rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center gap-3 border-b px-5 py-4 dark:border-slate-800">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-[10px] text-white">✓</span>
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Choose Import Method</h4>
              </div>

              {/* Grid of 4 beautiful import methods */}
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
                {/* 1. LinkedIn Search */}
                <div
                  onClick={() => setImportMethod('linkedin-search')}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                    importMethod === 'linkedin-search'
                      ? 'border-campaign-blue bg-blue-50/10 dark:border-campaign-blue dark:bg-campaign-blue/5 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400">
                      <Link className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">LinkedIn Search</span>
                    <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                      (Basic, Sales Nav, Post, Group or Event URL)
                    </p>
                  </div>
                  {importMethod === 'linkedin-search' && (
                    <span className="absolute top-3 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-campaign-blue text-[9px] text-white">✓</span>
                  )}
                </div>

                {/* 2. Upload CSV File */}
                <div
                  onClick={() => {
                    setImportMethod('upload-csv');
                    setCsvStep(1); // Default to dropzone when selected
                  }}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                    importMethod === 'upload-csv'
                      ? 'border-campaign-blue bg-blue-50/10 dark:border-campaign-blue dark:bg-campaign-blue/5 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
                      <UploadCloud className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Upload CSV File</span>
                      <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                        Upload LinkedIn profiles via CSV.{' '}
                        <span
                          className="text-campaign-blue font-semibold hover:underline"
                          onClick={(e) => {
                            e.stopPropagation();
                            alert('Downloading sample template CSV...');
                          }}
                        >
                          Download Sample
                        </span>
                      </p>
                    </div>
                  </div>
                  {importMethod === 'upload-csv' && (
                    <span className="absolute top-3 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-campaign-blue text-[9px] text-white">✓</span>
                  )}
                </div>

                {/* 3. Lookalike Audience */}
                <div
                  onClick={() => {
                    setImportMethod('lookalike-audience');
                    setShowLookalikeModal(true); // Pop up selector modal
                  }}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                    importMethod === 'lookalike-audience'
                      ? 'border-campaign-blue bg-blue-50/10 dark:border-campaign-blue dark:bg-campaign-blue/5 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-slate-800 dark:text-violet-400">
                      <Users className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Lookalike Audience</span>
                    <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                      Use Lead Finder to find audience, let AI find their lookalikes.
                    </p>
                  </div>
                  {importMethod === 'lookalike-audience' && (
                    <span className="absolute top-3 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-campaign-blue text-[9px] text-white">✓</span>
                  )}
                </div>

                {/* 4. Inbound Webhook */}
                <div
                  onClick={() => setImportMethod('inbound-webhook')}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                    importMethod === 'inbound-webhook'
                      ? 'border-campaign-blue bg-blue-50/10 dark:border-campaign-blue dark:bg-campaign-blue/5 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-slate-800 dark:text-pink-400">
                      <Webhook className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Inbound Webhook</span>
                    <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                      Sync leads from zapier, n8n make in real time
                    </p>
                  </div>
                  {importMethod === 'inbound-webhook' && (
                    <span className="absolute top-3 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-campaign-blue text-[9px] text-white">✓</span>
                  )}
                </div>
              </div>
            </div>

            {/* EXPANDED INTERACTIVE SECTION FOR SELECTED IMPORT METHOD */}
            
            {/* Option A: LinkedIn Search paste input */}
            {importMethod === 'linkedin-search' && (
              <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 animate-in slide-in-from-top-4 duration-200">
                <div className="flex items-center gap-2 border-b pb-3 dark:border-slate-800">
                  <span className="h-2 w-2 rounded-full bg-campaign-blue" />
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Paste LinkedIn Search URL</h4>
                </div>

                <div className="mt-4 space-y-3.5">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Find your target audience with{' '}
                    <span className="text-campaign-blue underline cursor-pointer">LinkedIn Search</span> or{' '}
                    <span className="text-campaign-blue underline cursor-pointer">Sales Navigator</span> or{' '}
                    <span className="text-campaign-blue underline cursor-pointer">Post URL</span> or{' '}
                    <span className="text-campaign-blue underline cursor-pointer">Group URL</span>.{' '}
                    <span className="text-campaign-blue font-bold hover:underline cursor-pointer">Search Guide</span>
                  </p>

                  <div className="flex gap-2.5">
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => {
                        setLinkedinUrl(e.target.value);
                        setLinkedinValidated(false);
                      }}
                      placeholder="https://www.linkedin.com/search/results/people/?keywords="
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 focus:border-campaign-blue focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />
                    <button
                      onClick={validateLinkedinUrl}
                      disabled={!linkedinUrl || isValidatingUrl}
                      className="rounded-xl bg-campaign-blue px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-campaign-blue-hover disabled:opacity-50 min-w-[90px]"
                    >
                      {isValidatingUrl ? 'Validating...' : linkedinValidated ? 'Validated ✓' : 'Validate'}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold italic">
                    * Paste the search URL directly from LinkedIn
                  </p>

                  {linkedinValidated && (
                    <div className="flex items-center gap-2 rounded-xl bg-green-50/50 p-3 text-xs font-semibold text-green-700 dark:bg-green-950/20 dark:text-green-400">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>LinkedIn Search URL validated successfully! Found 1,420 prospective leads matching your criteria.</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Option B: Upload CSV Drag & Drop and Mapping */}
            {importMethod === 'upload-csv' && (
              <div className="space-y-6">
                {csvStep === 1 ? (
                  /* STEP 1.1: DROPZONE */
                  <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 animate-in slide-in-from-top-4 duration-200">
                    <div className="flex items-center gap-2 border-b pb-3 dark:border-slate-800">
                      <span className="h-2 w-2 rounded-full bg-campaign-blue" />
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Upload CSV File (Step 1 of 2)</h4>
                    </div>

                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
                        dragActive
                          ? 'border-campaign-blue bg-blue-50/10'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept=".csv"
                        className="hidden"
                      />
                      <UploadCloud className="h-10 w-10 text-slate-400 mb-3 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Drag a File or <span className="text-campaign-blue underline">click to browse</span>
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">File with up to 100 rows works best</p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-400 gap-3">
                      <button
                        onClick={downloadSampleCSV}
                        className="flex items-center gap-1 text-campaign-blue hover:underline"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        Download template file (.csv)
                      </button>

                      <button
                        onClick={loadSampleCSVData}
                        className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 hover:underline bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-lg border border-emerald-100 dark:border-emerald-900/50 transition-all hover:scale-[1.02]"
                      >
                        <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
                        Load Demo Sample ⚡
                      </button>
                    </div>
                  </div>
                ) : (
                  /* STEP 1.2: CSV FIELD MAPPING SCREEN */
                  <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 animate-in zoom-in-95 duration-200 space-y-6">
                    <div className="flex items-center justify-between border-b pb-3.5 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-campaign-blue" />
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Map Properties & Verify Schema</h4>
                          <p className="text-xs font-medium text-slate-400">
                            Loaded <strong className="text-slate-700 dark:text-slate-300">{csvFileName}</strong> • {parsedRows.length} contacts found
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setCsvFile(null);
                          setParsedRows([]);
                          setParsedHeaders([]);
                          setFieldMappings({});
                          setCsvStep(1);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-red-500"
                        title="Delete file & restart"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                      {/* Left side: Contact Field Table mapping */}
                      <div className="lg:col-span-2 space-y-3.5">
                        <div className="grid grid-cols-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 pb-2 border-b dark:border-slate-800">
                          <span>Target Contact Field</span>
                          <span>CSV Source Column</span>
                        </div>

                        {TARGET_FIELDS.map((field) => {
                          const currentMappedHeader = fieldMappings[field.key] || 'Ignore field';
                          return (
                            <div key={field.key} className="grid grid-cols-2 items-start gap-4 py-2 border-b border-slate-50 dark:border-slate-900 last:border-0">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans">
                                    {field.label}
                                  </span>
                                  {field.required && (
                                    <span className="rounded bg-red-50 text-[9px] font-bold text-red-500 px-1 py-0.2 select-none">
                                      Required
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-400 font-medium">
                                  {field.desc}
                                </p>
                              </div>

                              {/* Dropdown column map selector */}
                              <div className="relative">
                                <select
                                  value={currentMappedHeader}
                                  onChange={(e) => {
                                    setFieldMappings({
                                      ...fieldMappings,
                                      [field.key]: e.target.value
                                    });
                                  }}
                                  className={`w-full appearance-none rounded-xl border px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-colors ${
                                    currentMappedHeader === 'Ignore field'
                                      ? 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                                      : 'border-blue-200 bg-blue-50/20 text-blue-600 dark:border-blue-900/30 dark:text-blue-400'
                                  }`}
                                >
                                  <option value="Ignore field">Ignore field (Skip Import)</option>
                                  {parsedHeaders.map(h => (
                                    <option key={h} value={h}>{h}</option>
                                  ))}
                                </select>
                                <ChevronRight className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 rotate-90" />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Right side: Unmapped Fields Sidebar */}
                      <div className="rounded-2xl bg-slate-50/50 p-4 border border-slate-100 dark:bg-slate-800/20 dark:border-slate-800">
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Unmapped Columns</h5>
                        <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                          These columns exist in your uploaded CSV but are not linked to any outbound campaign schema fields.
                        </p>
                        
                        <div className="relative mt-3">
                          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Filter unmapped"
                            value={unmappedSearchQuery}
                            onChange={(e) => setUnmappedSearchQuery(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-[11px] font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-campaign-blue dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>

                        <div className="mt-4 flex flex-col gap-2 max-h-48 overflow-y-auto">
                          {parsedHeaders
                            .filter(h => {
                              const isMapped = Object.values(fieldMappings).includes(h);
                              const matchesSearch = h.toLowerCase().includes(unmappedSearchQuery.toLowerCase());
                              return !isMapped && matchesSearch;
                            })
                            .map((h) => {
                              const filledCount = parsedRows.filter(r => r[h]?.trim()).length;
                              return (
                                <div key={h} className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{h}</span>
                                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                                    {filledCount}/{parsedRows.length} filled
                                  </span>
                                </div>
                              );
                            })}
                          {parsedHeaders.filter(h => !Object.values(fieldMappings).includes(h)).length === 0 && (
                            <div className="py-6 text-center text-[10px] font-bold text-slate-400 bg-white dark:bg-slate-950 rounded-xl border border-dashed border-slate-100">
                              All columns successfully matched!
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => {
                            // Smart auto-match all based on matches
                            const autoMappings: Record<string, string> = {};
                            TARGET_FIELDS.forEach(target => {
                              const lowerTarget = target.key.toLowerCase();
                              const match = parsedHeaders.find(h => {
                                const lowerHeader = h.toLowerCase();
                                return lowerHeader === lowerTarget ||
                                       lowerHeader.includes(lowerTarget) ||
                                       (lowerTarget === 'full name' && (lowerHeader === 'name' || lowerHeader === 'fullname' || lowerHeader === 'first_name'));
                              });
                              if (match) autoMappings[target.key] = match;
                            });
                            setFieldMappings(autoMappings);
                          }}
                          className="mt-5 block w-full text-center text-xs font-extrabold text-campaign-blue hover:underline"
                        >
                          Reset & Auto-Match Headers
                        </button>
                      </div>
                    </div>

                    {/* Mapped Contacts Preview Container */}
                    {parsedRows.length > 0 && (
                      <div className="rounded-2xl border border-slate-100/80 bg-slate-50/20 p-4 dark:border-slate-800 dark:bg-slate-900/10">
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500/20" />
                          Parsed Contact Preview (First {Math.min(3, parsedRows.length)} rows)
                        </h5>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Below is a real-time visualization of how your CSV records map to the outbound database schema.
                        </p>

                        <div className="mt-3.5 overflow-x-auto rounded-xl border bg-white dark:bg-slate-950">
                          <table className="w-full text-left text-[11px] border-collapse">
                            <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-400 dark:bg-slate-900 border-b dark:border-slate-800">
                              <tr>
                                {TARGET_FIELDS.map(f => (
                                  <th key={f.key} className="p-3 font-extrabold">{f.label}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                              {parsedRows.slice(0, 3).map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50/50">
                                  {TARGET_FIELDS.map(f => {
                                    const colName = fieldMappings[f.key];
                                    const val = (colName && colName !== 'Ignore field') ? row[colName] : null;
                                    return (
                                      <td key={f.key} className="p-3 font-semibold">
                                        {val ? (
                                          <span className="text-slate-700 dark:text-slate-300">{val}</span>
                                        ) : (
                                          <span className="text-slate-400 dark:text-slate-500 italic select-none font-medium">[Skipped]</span>
                                        )}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Option C: Lookalike Audience summary check */}
            {importMethod === 'lookalike-audience' && (
              <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 animate-in slide-in-from-top-4 duration-200">
                <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-campaign-blue" />
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Selected Lookalike Target</h4>
                  </div>
                  <button
                    onClick={() => setShowLookalikeModal(true)}
                    className="text-xs font-bold text-campaign-blue hover:underline"
                  >
                    Change List
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-campaign-blue dark:bg-slate-800">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {lookalikeLists.filter((l) => l.checked).map((l) => l.name).join(', ') || 'None selected'}
                      </p>
                      <p className="text-[10px] text-slate-400">Selected Lookalike Target List</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                    ~ {lookalikeLists.filter((l) => l.checked).reduce((sum, l) => sum + l.count, 0)} leads active
                  </span>
                </div>
              </div>
            )}

            {/* Option D: Inbound Webhook Settings */}
            {importMethod === 'inbound-webhook' && (
              <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 animate-in slide-in-from-top-4 duration-200">
                <div className="flex items-center gap-2 border-b pb-3 dark:border-slate-800">
                  <span className="h-2 w-2 rounded-full bg-campaign-blue" />
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Inbound Webhook Sync Endpoint</h4>
                </div>

                <div className="mt-4 space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Send post requests to this unique webhook URL to inject leads into this campaign dynamically in real time. Supports payloads from Zapier, n8n, and custom API services.
                  </p>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border p-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 select-all flex justify-between items-center">
                    <span>https://api.outreachflow.com/v1/webhooks/campaign_d943jf938</span>
                    <span className="text-[10px] uppercase font-bold text-campaign-blue bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded cursor-pointer" onClick={() => alert('Webhook copied!')}>Copy</span>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions for Step 1 */}
            <div className="flex justify-end pt-4 border-t dark:border-slate-800">
              <button
                onClick={handleNextStep}
                className="flex items-center gap-1.5 rounded-xl bg-campaign-blue px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 2: SENDER PROFILES (Image 6) ================= */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Tabs selection: LinkedIn Profile vs Email Accounts */}
            <div className="flex gap-2.5 border-b pb-4 dark:border-slate-800">
              <button
                onClick={() => setSenderTab('linkedin')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  senderTab === 'linkedin'
                    ? 'bg-campaign-blue text-white shadow-md'
                    : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800'
                }`}
              >
                LinkedIn Profile
              </button>
              <button
                onClick={() => setSenderTab('email')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  senderTab === 'email'
                    ? 'bg-campaign-blue text-white shadow-md'
                    : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800'
                }`}
              >
                Email Accounts
              </button>
            </div>

            {/* Sender panel card */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 dark:border-slate-800">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <span className="text-blue-600 font-black text-lg">in</span>
                    LinkedIn Profile
                  </h4>
                  <p className="text-xs text-slate-400">Pick which LinkedIn profiles you want to use for this campaign</p>
                </div>
                <button
                  onClick={() => setShowAddSenderModal(true)}
                  className="rounded-xl border border-campaign-blue bg-white px-4 py-2 text-xs font-bold text-campaign-blue hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  + Add Account
                </button>
              </div>

              {/* Table search filters */}
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <span>Show</span>
                  <select className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-slate-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800">
                    <option>10</option>
                    <option>25</option>
                    <option>50</option>
                  </select>
                </div>

                <div className="relative w-56">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-campaign-blue dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              {/* LinkedIn Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900 border-b dark:border-slate-800">
                    <tr>
                      <th className="p-3 w-10">
                        <input
                          type="checkbox"
                          checked={selectedSenders.length === MOCK_SENDER_PROFILES.length}
                          onChange={() => {
                            if (selectedSenders.length === MOCK_SENDER_PROFILES.length) {
                              setSelectedSenders([]);
                            } else {
                              setSelectedSenders(MOCK_SENDER_PROFILES.map((s) => s.id));
                            }
                          }}
                          className="h-4.5 w-4.5 rounded border-slate-300 text-campaign-blue focus:ring-campaign-blue"
                        />
                      </th>
                      <th className="p-3 font-bold">Name</th>
                      <th className="p-3 font-bold text-center">Health</th>
                      <th className="p-3 font-bold">Daily Limits</th>
                      <th className="p-3 font-bold">Account Type</th>
                      <th className="p-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_SENDER_PROFILES.map((send) => {
                      const isSelected = selectedSenders.includes(send.id);
                      return (
                        <tr key={send.id} className="border-b dark:border-slate-800 hover:bg-slate-50/40">
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                if (isSelected) {
                                  setSelectedSenders(selectedSenders.filter((id) => id !== send.id));
                                } else {
                                  setSelectedSenders([...selectedSenders, send.id]);
                                }
                              }}
                              className="h-4.5 w-4.5 rounded border-slate-300 text-campaign-blue focus:ring-campaign-blue"
                            />
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={send.avatar}
                                alt={send.name}
                                className="h-9 w-9 rounded-full object-cover ring-2 ring-white"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <p className="font-extrabold text-slate-700 dark:text-slate-200">{send.name}</p>
                                <p className="text-[10px] text-slate-400">{send.connections.toLocaleString()} connections</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            {/* Circular health indicator SVG wheel */}
                            <div className="relative inline-flex items-center justify-center">
                              <svg className="h-10 w-10 transform -rotate-90">
                                <circle cx="20" cy="20" r="16" stroke="#E2E8F0" strokeWidth="3" fill="transparent" className="dark:stroke-slate-800" />
                                <circle
                                  cx="20"
                                  cy="20"
                                  r="16"
                                  stroke="#F59E0B"
                                  strokeWidth="3.5"
                                  fill="transparent"
                                  strokeDasharray={2 * Math.PI * 16}
                                  strokeDashoffset={2 * Math.PI * 16 * (1 - send.health / 100)}
                                />
                              </svg>
                              <span className="absolute text-[10px] font-extrabold text-slate-700 dark:text-slate-200">{send.health}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="rounded-lg bg-slate-50 dark:bg-slate-900 border px-2.5 py-1 font-semibold text-slate-600 dark:text-slate-400">
                              {send.dailyLimits}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                              <span className="bg-blue-600 text-white rounded px-1 py-0.5 text-[9px] font-black">in</span>
                              Premium
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="rounded-full bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400 px-2.5 py-0.5 text-[10px] font-bold">
                              Connected
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal for adding sender profiles */}
            {showAddSenderModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border dark:border-slate-800">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">Connect LinkedIn Account</h4>
                  <p className="text-xs text-slate-400 mb-4">Integrate your LinkedIn profile cookie/session to outreach leads safely.</p>
                  
                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">LinkedIn Username/Email</label>
                      <input type="text" placeholder="e.g. edgar@premium.com" className="w-full rounded-xl border p-2.5 text-xs dark:bg-slate-800" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">LinkedIn Session Cookie (LI_AT)</label>
                      <input type="password" placeholder="AQEDAS..." className="w-full rounded-xl border p-2.5 text-xs dark:bg-slate-800" />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end gap-3.5">
                    <button onClick={() => setShowAddSenderModal(false)} className="rounded-xl border px-4 py-2 text-xs font-bold">Cancel</button>
                    <button onClick={() => { setShowAddSenderModal(false); alert('Account connected successfully!'); }} className="rounded-xl bg-campaign-blue text-white px-5 py-2 text-xs font-bold">Connect Account</button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions for Step 2 */}
            <div className="flex justify-between pt-4 border-t dark:border-slate-800">
              <button
                onClick={() => setStep(0)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                onClick={handleNextStep}
                className="flex items-center gap-1.5 rounded-xl bg-campaign-blue px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 3: CAMPAIGN CONFIG SETTINGS (Image 5) ================= */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Campaign Name Input */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                Campaign name
              </label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="New Outreach Campaign"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 focus:border-campaign-blue focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            {/* Sending Window Definition and AI Assist Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              
              {/* Left Column: Sending Window Settings */}
              <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-4">
                <div className="border-b pb-2.5 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Sending Window</h4>
                  <p className="text-[10px] text-slate-400">Define when the campaign runs</p>
                </div>

                {/* Window preset select dropdown */}
                <div className="relative">
                  <select
                    value={sendingWindow}
                    onChange={(e) => setSendingWindow(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 focus:border-campaign-blue focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option>USA Outreach Time</option>
                    <option>European Core Business Hours</option>
                    <option>Asia-Pacific Target Hours</option>
                  </select>
                  <ChevronRight className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 rotate-90" />
                </div>

                {/* Day selector toggler pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(Object.keys(activeDays) as Array<keyof typeof activeDays>).map((day) => {
                    const active = activeDays[day];
                    return (
                      <button
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`rounded-lg border px-3 py-1.5 text-[10px] font-bold transition-all ${
                          active
                            ? 'border-campaign-blue bg-campaign-blue text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                  <button className="rounded-lg p-1.5 text-slate-300 hover:text-red-500" title="Delete Sending Window">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Time range and timezone inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value)}
                      placeholder="11:30 AM - 04:00 PM"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="USA Timezone"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    />
                  </div>
                </div>

                <button
                  onClick={() => alert('New Sending Window panel slot added!')}
                  className="text-xs font-bold text-campaign-blue hover:underline"
                >
                  + Add New Window
                </button>
              </div>

              {/* Right Column: AI Assist settings panel */}
              <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-4">
                <div className="flex items-center justify-between border-b pb-2.5 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-campaign-blue" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">AI Assist <span className="text-[10px] text-slate-400 font-semibold">(Optional)</span></h4>
                      <p className="text-[10px] text-slate-400">Configure AI auto replies and triggers</p>
                    </div>
                  </div>
                  <button
                    onClick={() => alert("Loading AI training simulator...")}
                    className="rounded-xl bg-campaign-blue px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-campaign-blue-hover"
                  >
                    Train AI
                  </button>
                </div>

                {/* Switch 1: Auto message after reply */}
                <div className="flex items-start justify-between gap-4 py-1">
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">Auto message after reply detected</h5>
                    <p className="text-[10px] text-slate-400">AI auto-replies to leads who message you back</p>
                  </div>
                  {/* Dynamic switch button */}
                  <button
                    onClick={() => setAutoMessage(!autoMessage)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      autoMessage ? 'bg-campaign-blue' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        autoMessage ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Switch 2: Auto handle leads after followup */}
                <div className="flex items-start justify-between gap-4 py-1">
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Auto handle leads after{' '}
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={followupCount}
                        onChange={(e) => setFollowupCount(parseInt(e.target.value) || 2)}
                        className="inline-block w-8 rounded border border-slate-200 bg-slate-50 text-center text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-campaign-blue dark:bg-slate-800 dark:text-slate-200"
                      />{' '}
                      Follow-ups
                    </h5>
                    <p className="text-[10px] text-slate-400">AI takes over after specified follow-ups</p>
                  </div>
                  {/* Dynamic switch button */}
                  <button
                    onClick={() => setAutoHandle(!autoHandle)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      autoHandle ? 'bg-campaign-blue' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        autoHandle ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Select events to trigger Zapier checkbox header */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-4">
              <label className="flex items-center gap-2.5 cursor-pointer pb-2 border-b dark:border-slate-800">
                <input
                  type="checkbox"
                  checked={triggerZapier}
                  onChange={(e) => setTriggerZapier(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-slate-300 text-campaign-blue focus:ring-campaign-blue"
                />
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                  Select events to trigger zapier
                  <HelpCircle className="h-4 w-4 text-slate-400" />
                </div>
              </label>

              {triggerZapier && (
                <div className="space-y-4 animate-in slide-in-from-top-2 duration-150">
                  {/* Event list checkboxes */}
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zapierEvents.response}
                        onChange={(e) => setZapierEvents({ ...zapierEvents, response: e.target.checked })}
                        className="h-4 w-4 rounded text-campaign-blue"
                      />
                      Response received
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zapierEvents.sent}
                        onChange={(e) => setZapierEvents({ ...zapierEvents, sent: e.target.checked })}
                        className="h-4 w-4 rounded text-campaign-blue"
                      />
                      Invite sent
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zapierEvents.accepted}
                        onChange={(e) => setZapierEvents({ ...zapierEvents, accepted: e.target.checked })}
                        className="h-4 w-4 rounded text-campaign-blue"
                      />
                      Invitation accepted
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zapierEvents.withdrawn}
                        onChange={(e) => setZapierEvents({ ...zapierEvents, withdrawn: e.target.checked })}
                        className="h-4 w-4 rounded text-campaign-blue"
                      />
                      Invitation withdrawn
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zapierEvents.followup}
                        onChange={(e) => setZapierEvents({ ...zapierEvents, followup: e.target.checked })}
                        className="h-4 w-4 rounded text-campaign-blue"
                      />
                      Followup Sent
                    </label>
                  </div>

                  {/* Integrations Works With */}
                  <div className="flex items-center gap-3 border-t pt-3 text-[11px] font-bold text-slate-400 dark:border-slate-800">
                    <span>Works With:</span>
                    <span className="bg-orange-50 text-orange-600 rounded px-1.5 py-0.5 text-[9px] uppercase tracking-wide">Zapier</span>
                    <span className="bg-red-50 text-red-600 rounded px-1.5 py-0.5 text-[9px] uppercase tracking-wide">n8n</span>
                    <span className="bg-slate-50 text-slate-600 dark:bg-slate-800 rounded px-1.5 py-0.5 text-[9px] uppercase tracking-wide">Webhooks</span>
                  </div>
                </div>
              )}
            </div>

            {/* Informational footer message */}
            <p className="text-[11px] leading-relaxed text-slate-400 font-semibold max-w-2xl">
              If a lead answers your invite, message, or InMail, we stop sending further steps automatically.{' '}
              <span className="text-campaign-blue underline cursor-pointer hover:text-campaign-blue-hover">Learn more</span>
            </p>

            {/* Bottom Actions for Step 3 */}
            <div className="flex justify-between pt-4 border-t dark:border-slate-800">
              <button
                onClick={() => setStep(1)}
                disabled={!!campaignToEdit}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
              {campaignToEdit ? (
                <button
                  onClick={triggerLaunch}
                  className="flex items-center gap-1.5 rounded-xl bg-green-600 hover:bg-green-700 px-6 py-2.5 text-xs font-bold text-white shadow-lg transition-all hover:scale-[1.03] active:scale-[0.97]"
                >
                  Save Changes
                  <Check className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleNextStep}
                  className="flex items-center gap-1.5 rounded-xl bg-campaign-blue px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover"
                >
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= STEP 4: STATS / LAUNCH STATE (Image 4) ================= */}
        {step === 3 && (
          <div className="flex flex-col items-center justify-center py-10 text-center animate-in zoom-in-95 duration-200">
            {/* Custom vector mock for reports/pie-chart "No Stats Yet" */}
            <div className="mb-6 relative flex justify-center items-center">
              <svg width="200" height="150" viewBox="0 0 200 150" fill="none" className="max-w-full">
                <rect x="20" y="20" width="160" height="100" rx="12" fill="#F1F5F9" className="dark:fill-slate-800" />
                <rect x="35" y="35" width="60" height="40" rx="6" fill="#E2E8F0" className="dark:fill-slate-700" />
                <rect x="40" y="80" width="80" height="6" rx="3" fill="#94A3B8" />
                <rect x="40" y="90" width="50" height="6" rx="3" fill="#CBD5E1" />
                {/* Visual Pie Chart */}
                <circle cx="130" cy="55" r="22" stroke="#CBD5E1" strokeWidth="6" fill="transparent" />
                <path d="M130 33 A22 22 0 0 1 152 55" stroke="#3B82F6" strokeWidth="6.5" strokeLinecap="round" fill="transparent" />
              </svg>
              <div className="absolute top-12 left-20 h-5 w-5 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center animate-bounce">
                <Sparkles className="h-3 w-3 text-campaign-blue" />
              </div>
            </div>

            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">No Stats Yet</h3>
            <p className="mt-2 text-xs text-slate-400 max-w-sm">
              Once Campaign is launched, Statistics will be shown here.
            </p>

            {/* Giant Launch Campaign Button */}
            <button
              onClick={triggerLaunch}
              className="mt-6 flex items-center gap-2 rounded-xl bg-campaign-blue px-6 py-3 font-semibold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover transition-all hover:scale-[1.03] active:scale-[0.97]"
            >
              <Zap className="h-5 w-5 animate-pulse text-yellow-300 fill-yellow-300" />
              Launch Campaign
            </button>

            {/* Quick Back Navigation link */}
            <button
              onClick={() => setStep(2)}
              className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              Back to Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
