import * as React from 'react';
import { styled } from 'styled-components';
import { Card, Root, Title } from '@/components/card';

interface CustomTitle {
  children: React.ReactNode;
  color?: 'red' | 'blue';
}

const CustomTitle = ({ children, color }: CustomTitle) => (
  <Title style={{ color }} data-custom="custom">
    {children}
  </Title>
);

const CustomRoot = styled(Root)`
  border: 2px solid red;
`;

export default function App() {
  return (
    <>
      <Card title="Lorem Ipsum" description="Lorem ipsum dolor" />
      <br />
      <Card
        title={<strong>Slot Title</strong>}
        description="Slot Description"
        slotProps={{
          title: {
            className: 'accent',
          },
          description: {
            style: { color: 'gray' },
          },
        }}
      />
      <br />
      <Card
        title="Custom Title"
        description="Lorem ipsum dolor"
        slots={{
          root: CustomRoot,
          title: CustomTitle,
        }}
        slotProps={{
          root: {
            onClick: () => console.log('root click'),
            style: {
              backgroundColor: 'lightgray',
            },
          },
          title: {
            color: 'blue',
          },
        }}
      />
    </>
  );
}
