declare module 'remote_feed/Module' {
  import type { ComponentType } from 'react';
  const Module: ComponentType<{ onNavigate?: (path: string) => void }>;
  export default Module;
}

declare module 'remote_article/Module' {
  import type { ComponentType } from 'react';
  const Module: ComponentType<{
    articleId?: string;
    onNavigate?: (path: string) => void;
  }>;
  export default Module;
}

declare module 'remote_search/Module' {
  import type { ComponentType } from 'react';
  const Module: ComponentType<{ onNavigate?: (path: string) => void }>;
  export default Module;
}

declare module 'remote_profile/Module' {
  import type { ComponentType } from 'react';
  const Module: ComponentType<{ onNavigate?: (path: string) => void }>;
  export default Module;
}
