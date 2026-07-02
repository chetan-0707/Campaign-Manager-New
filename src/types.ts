export interface Campaign {
  id: string;
  name: string;
  status: 'Running' | 'Paused' | 'Completed' | 'Draft';
  createdAt: string;
  channels: ('LinkedIn' | 'Email')[];
  crmStatus: 'Synced' | 'Not Synced' | 'Syncing';
  crmLastSynced?: string;
  invitesSent: number;
  invitesAcceptedRate: number; // e.g. 15 for 15%
  repliesReceived: number;
  replyRate: number; // e.g. 10 for 10%
  emailSent: number;
  emailOpenedRate: number; // e.g. 10 for 10%
  dailyLimit: string;
  senders: { name: string; avatar: string }[];
}

export type ImportMethod = 'linkedin-search' | 'upload-csv' | 'lookalike-audience' | 'inbound-webhook';

export interface SenderProfile {
  id: string;
  name: string;
  avatar: string;
  connections: number;
  health: number; // 0-100
  dailyLimits: string;
  accountType: 'Premium' | 'Standard';
  status: 'Connected' | 'Disconnected';
  type: 'linkedin' | 'email';
}

export interface ActivityLog {
  id: string;
  time: string;
  event: string;
  user: string;
  type: 'start' | 'reply' | 'message' | 'accepted' | 'pause';
}

export interface LookalikeList {
  id: string;
  name: string;
  count: number;
  checked: boolean;
}

export interface CSVFieldMapping {
  contactField: string;
  csvColumn: string;
  count: number;
}
