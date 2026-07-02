import { Campaign, SenderProfile, ActivityLog, LookalikeList, CSVFieldMapping } from './types';

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: '1',
    name: 'Tech Founder',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Synced',
    crmLastSynced: '2h ago',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'John Doe', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces' },
      { name: 'Aman S.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '2',
    name: 'Growth Campaign',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Not Synced',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'Suresh K.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces' },
      { name: 'Aman S.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '3',
    name: 'Campaign P...',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Not Synced',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'Sarah L.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=faces' },
      { name: 'John Doe', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '4',
    name: 'Lead Engine',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Synced',
    crmLastSynced: '1d ago',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'John Doe', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces' },
      { name: 'Suresh K.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '5',
    name: 'Campaign Hub',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Synced',
    crmLastSynced: '5h ago',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'Aman S.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces' },
      { name: 'John Doe', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '6',
    name: 'Tech Founder',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Synced',
    crmLastSynced: '6h ago',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'Suresh K.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces' },
      { name: 'Sarah L.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '7',
    name: 'Tech Founder',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Synced',
    crmLastSynced: '6h ago',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'Sarah L.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=faces' },
      { name: 'Suresh K.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces' }
    ]
  },
  {
    id: '8',
    name: 'Tech Founder',
    status: 'Running',
    createdAt: '21 Jan, 2026',
    channels: ['LinkedIn', 'Email'],
    crmStatus: 'Synced',
    crmLastSynced: '6h ago',
    invitesSent: 265,
    invitesAcceptedRate: 15,
    repliesReceived: 125,
    replyRate: 10,
    emailSent: 400,
    emailOpenedRate: 10,
    dailyLimit: '40 invites/day',
    senders: [
      { name: 'Sarah L.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=faces' },
      { name: 'Suresh K.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces' }
    ]
  }
];

export const MOCK_SENDER_PROFILES: SenderProfile[] = [
  {
    id: 's1',
    name: 'Edgar Jones',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=faces',
    connections: 1250,
    health: 72,
    dailyLimits: 'Invites: 40 / day',
    accountType: 'Premium',
    status: 'Connected',
    type: 'linkedin'
  }
];

export const MOCK_ACTIVITY_LOGS: ActivityLog[] = [
  { id: 'a1', time: '09:14 AM', event: 'Campaign started', user: 'Aman S.', type: 'start' },
  { id: 'a2', time: '10:30 AM', event: 'Reply received', user: 'Suresh K.', type: 'reply' },
  { id: 'a3', time: '10:35 AM', event: 'Follow-up message sent', user: 'System', type: 'message' },
  { id: 'a4', time: '10:35 AM', event: 'Connection accepted', user: 'Suresh K. (Prospect)', type: 'accepted' },
  { id: 'a5', time: '10:45 AM', event: 'Campaign paused', user: 'Aman S.', type: 'pause' }
];

export const INITIAL_LOOKALIKE_LISTS: LookalikeList[] = [
  { id: 'l1', name: 'Founder', count: 1000, checked: true },
  { id: 'l2', name: 'Tech Profiles', count: 1000, checked: false }
];

export const MOCK_FIELD_MAPPINGS: CSVFieldMapping[] = [
  { contactField: 'Full name', csvColumn: 'Full name', count: 35 },
  { contactField: 'First name', csvColumn: 'First name', count: 3 },
  { contactField: 'Last name', csvColumn: 'Last name', count: 12 },
  { contactField: 'Company Name', csvColumn: 'Company Name', count: 36 },
  { contactField: 'Position', csvColumn: 'Position', count: 25 },
  { contactField: 'Headline', csvColumn: 'Headline', count: 25 }
];

export const MOCK_UNMAPPED_FIELDS = [
  { name: 'Location', count: 9, matches: 3 },
  { name: 'Industry', count: 3, matches: 3 },
  { name: 'Notes', count: 9, matches: 9 }
];
