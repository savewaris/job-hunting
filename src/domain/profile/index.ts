import masterProfileData from './master-profile.json';
import { MasterProfile, Project } from '@/types/profile';

// Kept here, not in master-profile.json: the profile sync rewrites that file from the website database.
const EXTRA_PROJECTS: Project[] = [
  {
    title: 'Tiddy Studio — NFC Music Tag App',
    description:
      'Mobile app that writes a shared song link onto an NFC tag, so tapping the tag with a phone opens the song. Built with React Native and Expo in TypeScript, with share-sheet input, NFC writing and Jest tests, and tested on a real Android phone. Not yet released on Google Play.',
    tags: 'React Native, Expo, TypeScript, NFC, Jest, Android',
  },
  {
    title: 'Tiddy Song Links — Open a Song in Any Music App',
    description:
      'Public web page behind the Tiddy tags. The person picks Spotify, Apple Music or YouTube Music once, and the page remembers the choice and opens the song in that app. Live, and confirmed with real tag taps on an Android phone.',
    tags: 'JavaScript, HTML, CSS, GitHub Pages, Deep Links',
    demoUrl: 'https://savewaris.github.io/tiddy',
  },
];

export function getMasterProfile(): MasterProfile {
  const profile = masterProfileData as MasterProfile;
  return { ...profile, projects: [...EXTRA_PROJECTS, ...profile.projects] };
}

export function getTargetSkills(): string[] {
  return (masterProfileData as MasterProfile).skills;
}

export function getTargetRoles(): string[] {
  return (masterProfileData as MasterProfile).preferences.targetRoles;
}

export function getCandidateContact(): {
  fullName: string;
  preferredName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
} {
  const profile = masterProfileData as MasterProfile;
  const website =
    profile.websiteUrl ||
    profile.socials?.find((s) => /website|portfolio/i.test(s.platform))?.url ||
    'https://personal-website-full-stack.vercel.app';
  const linkedin =
    profile.linkedinUrl ||
    profile.socials?.find((s) => s.platform.toLowerCase() === 'linkedin')?.url ||
    '';
  const github =
    profile.githubUrl ||
    profile.socials?.find((s) => s.platform.toLowerCase() === 'github')?.url ||
    'https://github.com/savewaris';

  return {
    fullName: profile.fullName,
    preferredName: profile.preferredName || 'Save Waris',
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
    website,
    linkedin,
    github,
  };
}
