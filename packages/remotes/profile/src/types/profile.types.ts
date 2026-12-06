export interface ProfilePreferences {
  displayName: string;
  digestEnabled: boolean;
  preferredCategory: string;
}

export interface ProfileModuleProps {
  onNavigate?: (path: string) => void;
}
