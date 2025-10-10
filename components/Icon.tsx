import React from 'react';

type IconName = 'upload' | 'download' | 'reset' | 'zoomIn' | 'zoomOut' | 'sparkles' | 'loading' | 'palette' | 'compare' | 'crop' | 'eraser' | 'lightbulb' | 'upscale' | 'camera' | 'pencil';

interface IconProps {
  name: IconName;
  className?: string;
}

const icons: Record<IconName, React.ReactNode> = {
  upload: <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />,
  download: <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />,
  reset: <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.18-3.185m-11.665 0a8.25 8.25 0 01-11.664 0l-3.18 3.184" />,
  zoomIn: <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />,
  zoomOut: <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5h-6" />,
  sparkles: <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.553L16.5 21.75l-.398-1.197a3.375 3.375 0 00-2.456-2.456L12.75 18l1.197-.398a3.375 3.375 0 002.456-2.456L16.5 14.25l.398 1.197a3.375 3.375 0 002.456 2.456l1.197.398-1.197.398a3.375 3.375 0 00-2.456 2.456z" />,
  loading: <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.18-3.185m-11.665 0a8.25 8.25 0 01-11.664 0l-3.18 3.184" />,
  palette: <>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 1 1 0-18a9 8 0 0 1 9 8a4.5 4 0 0 1-4.5 4h-2.5a2 2 0 0 0-1 3.75a1.3 1.3 0 0 1-1 2.25" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 10.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 7.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
  </>,
  compare: <>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18" />
  </>,
  crop: <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H4.5A2.25 2.25 0 0 0 2.25 6v3.75m19.5 0V6A2.25 2.25 0 0 0 19.5 3.75h-3.75m0 16.5h3.75a2.25 2.25 0 0 0 2.25-2.25V18m-19.5 0v2.25A2.25 2.25 0 0 0 4.5 22.5h3.75" />,
  eraser: <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.83-5.83M11.42 15.17L4.844 21.75 2.25 19.156l6.576-6.576M11.42 15.17L15.17 11.42m0 0L21.75 4.844 19.156 2.25 12.58 8.828m2.59 2.59l-6.576 6.576" />,
  lightbulb: <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.311a6.01 6.01 0 00-3.75 0M10.5 3.75v-.375c0-.621.504-1.125 1.125-1.125h.75c.621 0 1.125.504 1.125 1.125v.375m-3.75 0h3.75M12 15.75c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6z" />,
  upscale: <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75h4.5m0 0v4.5m0-4.5L2.25 9.75M20.25 3.75h-4.5m0 0v4.5m0-4.5l5.25 6M3.75 20.25h4.5m0 0v-4.5m0 4.5L2.25 14.25m18 6h-4.5m0 0v-4.5m0 4.5l5.25-6" />,
  camera: <>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
  </>,
  pencil: <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
};

const Icon: React.FC<IconProps> = ({ name, className = 'w-6 h-6' }) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`${className} ${name === 'loading' ? 'animate-spin' : ''}`}>
      {icons[name]}
    </svg>
  );
};

export default Icon;
