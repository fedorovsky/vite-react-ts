import type { ComponentPropsWithoutRef } from 'react';
import * as Styled from './title.styled.ts';

export type TitleProps = ComponentPropsWithoutRef<'h3'>;

export const Title = (props: TitleProps) => {
  return <Styled.Title {...props} />;
};
