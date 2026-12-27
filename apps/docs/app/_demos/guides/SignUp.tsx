'use client';
/* Demo: a form with a rule of its own beside the browser's. */
import { useState } from 'react';
import { Button, Form, Stack, TextInput, usePrismataForm } from '@prismata/react';

export default function SignUp() {
  const [sentTo, setSentTo] = useState('');
  const { formProps, formErrors, setErrors } = usePrismataForm({
    onSubmit: (values) => {
      const { email, again } = values as { email: string; again: string };
      if (email !== again) setErrors({ again: ['The two addresses don’t match.'] });
      else setSentTo(email);
    },
  });
  return (
    <Form form={formProps} formErrors={formErrors}>
      <Stack gap="md" align="stretch">
        <TextInput name="email" type="email" label="Email" isRequired />
        <TextInput name="again" type="email" label="Email again" isRequired />
        <Button type="submit" variant="primary">Sign up</Button>
        <p role="status">{sentTo ? `Signed up as ${sentTo}.` : ''}</p>
      </Stack>
    </Form>
  );
}
