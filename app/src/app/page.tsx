'use client'

import { LinkOutlined, LoadingOutlined, ReloadOutlined, SendOutlined, WhatsAppOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Flex, Input, Layout, message, Space, Spin, Steps, theme, Tooltip, Typography } from 'antd';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const { Header } = Layout;
const { Text, Title } = Typography;
const { darkAlgorithm, defaultAlgorithm } = theme;

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#fff',
  height: 42,
  paddingInline: 48,
  lineHeight: '42px',
  backgroundColor: '#1F1F1F',
};

export default function Home() {
  const [formVisible, setFormVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState('');
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setFormVisible(false);
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_LAMBDA_API_URL;
      if (!apiUrl) {
        throw new Error("API URL is not defined in the environment variables");
      }

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ "url": url }),
      });

      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const result = await response.json();
      setProcessedUrl(result.url)
    } catch (error) {
      console.error(error);
      setProcessedUrl("Error");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(processedUrl!);
      clipboardSucess();
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      errorMessage('Error copying to clipboard: ' + err as string)
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const urlClipboard: string = await navigator.clipboard.readText();
      setUrl(urlClipboard);
    } catch (err) {
      console.error('Error copying from clipboard:', err);
      errorMessage('Error copying from clipboard: ' + err as string)
    }
  }

  const shareWhatsapp = () => {
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(processedUrl!)}`;
    window.open(whatsappUrl, '_blank');
  };

  const clipboardSucess = () => {
    messageApi.open({
      type: 'success',
      content: 'Copied successfully!'
    })
  }

  const errorMessage = (error: string) => {
    messageApi.open({
      type: 'error',
      content: error
    })
  }

  const resetApplication = () => {
    setFormVisible(true);
    setLoading(false);
    setUrl('')
    setProcessedUrl(null)
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: resolvedTheme === 'dark' ? darkAlgorithm : defaultAlgorithm,
      }}
    >
      {contextHolder}
      <Header style={headerStyle}><LinkOutlined /> Social Media Gateway</Header>
      <Flex justify='center' align='center' style={{ height: '100vh' }}>
        {
          formVisible &&
          <Flex vertical justify='center' align='center' gap={'small'}>
            <Title level={2} style={{ textAlign: 'center' }}>Try it now and share social media videos worry-free!</Title>
            <Title level={4}>How to use</Title>
            <Steps
              direction='vertical'
              current={4}
              items={[
                {
                  title: 'Enter the URL',
                  description: 'In the input field, paste the URL of the social media video you want to share',
                  icon: 1
                },
                {
                  title: 'Click on Process',
                  description: 'Wait a few seconds while our app removes the original user\'s information',
                  icon: 2,
                },
                {
                  title: 'Receive the Anonymous URL',
                  description: 'That\'s it! You\'ll have a new URL, free of any identifiers',
                  icon: 3,
                },
              ]}
            />
            <div style={{ height: '5vh' }} />
            <Space.Compact>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                style={{ width: '70vw' }}
                placeholder='http://vm.tiktok/...'
                size='large' />
              <Tooltip placement='top' title='Paste the URL' open>
                <Button onClick={pasteFromClipboard} type='primary' icon={<LinkOutlined />} size='large'></Button>
              </Tooltip>
            </Space.Compact>
            <Tooltip placement='bottom' title='Click to Process' open>
              <Button
                size='large'
                shape='circle'
                type='primary'
                icon={<SendOutlined />}
                onClick={handleSubmit} />
            </Tooltip>
            <div style={{ height: '5vh' }} />
            <Text
              style={{ textAlign: 'center' }}>
              {"Remove user identification from social media URLs in seconds. Share securely and maintain your privacy with our application."}
            </Text>
            <Text>Share it with those who need to use it too!</Text>
            <Button
              size='large'
              shape='default'
              type='primary'
              icon={<LinkOutlined />}>Share</Button>
          </Flex>
        }
        {
          loading && <Spin indicator={<LoadingOutlined spin />} size='large' />
        }
        {
          processedUrl &&
          (
            <Flex vertical justify='center' align='center' gap={'small'}>
              <Title
                level={3}
                style={{ textAlign: 'center' }}>
                {"Here's your URL without identification, share it without worry!"}
              </Title>
              <Input
                value={processedUrl}
                style={{ width: '70vw' }}
                size='large' />
              <Flex gap={'small'}>
                <Button
                  size='large'
                  shape='circle'
                  type='primary'
                  icon={<LinkOutlined />}
                  onClick={copyToClipboard} />
                <Button
                  size='large'
                  shape='circle'
                  type='primary'
                  icon={<WhatsAppOutlined />}
                  onClick={shareWhatsapp} />
              </Flex>
              <Tooltip placement='bottom' title={'Restart app'} open>
                <Button
                  size='large'
                  shape='circle'
                  type='primary'
                  icon={<ReloadOutlined />}
                  onClick={resetApplication}
                />
              </Tooltip>
            </Flex>
          )
        }
      </Flex>
    </ConfigProvider>
  );
}