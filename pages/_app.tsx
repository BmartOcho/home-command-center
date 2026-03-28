import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { Layout } from '@/components/Layout';
import { useRouter } from 'next/router';
import { getAuthFromStorage } from '@/lib/auth';
import { useEffect, useState } from 'react';

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check auth status on mount
    const { authenticated } = getAuthFromStorage();
    const isLoginPage = router.pathname === '/';

    if (!authenticated && !isLoginPage) {
      router.replace('/');
    }

    setIsReady(true);
  }, [router]);

  if (!isReady) {
    return <div>Loading...</div>;
  }

  // Don't wrap login page with layout
  if (router.pathname === '/') {
    return <Component {...pageProps} />;
  }

  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}
