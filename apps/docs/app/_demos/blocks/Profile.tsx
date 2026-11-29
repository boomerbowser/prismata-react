'use client';
/* Demo: ProfileBlock. */
import { ProfileBlock } from '@prismata/react/blocks';

export default function Profile() {
  return (
    <ProfileBlock
      name="Ada Lovelace"
      subtitle="Design systems lead, London"
      details={[
        { label: 'Email', value: 'ada@meridian.example' },
        { label: 'Team', value: 'Design systems' },
        { label: 'Joined', value: 'March 2024' },
      ]}
      actions={[{ id: 'message', label: 'Send a message', onPress: () => {} }]}
      onEdit={() => {}}
    />
  );
}
