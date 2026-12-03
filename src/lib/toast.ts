import toast from 'react-hot-toast';

export function showUploadToast(message: string): void {
  toast.success(message, {
    duration: 3500,
    style: {
      background: '#3399ff',
      color: '#ffffff',
      fontWeight: '600',
      borderRadius: '0.625rem',
      boxShadow: '0 10px 25px -5px rgba(51, 153, 255, 0.35)',
    },
    iconTheme: {
      primary: '#ffffff',
      secondary: '#3399ff',
    },
  });
}
