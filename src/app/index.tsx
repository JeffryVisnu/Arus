import { Redirect } from 'expo-router';
import React from 'react';
import { settingOn, useSettings } from '@/lib/settings';

export default function Index() {
  const { settings, loading } = useSettings();
  if (loading) return null;
  return <Redirect href={settingOn(settings, 'onboarding_done') ? '/(tabs)' : '/onboarding'} />;
}
