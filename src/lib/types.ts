
import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'member' | 'moderator' | 'expert' | 'admin';

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  anonymousMode: boolean;
  ageRange?: string; // e.g., '40-45', '46-50'
  createdAt: Timestamp;
  photoURL?: string;
  bannerURL?: string;
}

export type PostStatus = 'published' | 'flagged' | 'removed';
export type AuthorDisplay = {
  authorId: string;
  displayName: string;
  photoURL?: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorDisplay: AuthorDisplay;
  anonymous: boolean;
  title: string;
  body: string;
  category: string;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
  commentCount: number;
  likeCount: number;
  expertReviewed: boolean;
  sensitiveTopic: boolean;
  status: PostStatus;
}

export type CommentStatus = 'published' | 'flagged' | 'removed';

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorDisplay: AuthorDisplay;
  anonymous: boolean;
  body: string;
  createdAt: Timestamp;
  status: CommentStatus;
}

export interface Resource {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string; // Markdown or HTML
  category: string;
  reviewedBy: string; // Expert's name or title
  expertProfileId?: string;
  published: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type ReportTargetType = 'post' | 'comment' | 'user';
export type ReportStatus = 'open' | 'reviewed' | 'closed';

export interface Report {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  targetOwnerId?: string;
  reason: string;
  details?: string;
  reportedBy: string; // UID of reporting user
  createdAt: Timestamp;
  status: ReportStatus;
}

export interface DoctorQuestions {
  id: string;
  ownerId: string;
  symptoms?: string;
  duration?: string;
  cycleChanges?: string;
  moodChanges?: string;
  sleepChanges?: string;
  concerns?: string;
  doctorQuestions?: string;
  treatmentQuestions?: string;
  privateNotes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CircleVisibility = 'public' | 'private' | 'secret';

export interface SupportCircle {
  id: string;
  name: string;
  slug: string;
  description: string;
  memberCount: number;
  visibility: CircleVisibility;
  createdAt: Timestamp;
}

export type EventHostType = 'expert' | 'moderator' | 'community';

export interface Event {
  id: string;
  title: string;
  description: string;
  hostType: EventHostType;
  hostName: string;
  startAt: Timestamp;
  endAt: Timestamp;
  published: boolean;
  createdAt: Timestamp;
}

export interface ExpertProfile {
  id: string;
  displayName: string;
  title: string; // e.g., 'MD, PhD', 'Registered Dietitian'
  credentials: string[];
  specialty: string;
  bio: string;
  verified: boolean;
  createdAt: Timestamp;
}

    
