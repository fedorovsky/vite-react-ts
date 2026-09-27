import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { Root } from './root';
import { Title } from './title';
import { Description } from './description';

// Card provides children for every slot.
type SlotProps<T extends ElementType> = Omit<
  ComponentPropsWithoutRef<T>,
  'children'
> & { children?: never };

export interface CardProps<
  TRoot extends ElementType = typeof Root,
  TTitle extends ElementType = typeof Title,
  TDescription extends ElementType = typeof Description,
> {
  title: ReactNode;
  description: ReactNode;

  /** Components used to render each part of the card. */
  slots?: {
    root?: TRoot;
    title?: TTitle;
    description?: TDescription;
  };

  /** Props inferred from the corresponding slot component. */
  slotProps?: {
    root?: SlotProps<TRoot>;
    title?: SlotProps<TTitle>;
    description?: SlotProps<TDescription>;
  };
}

export const Card = <
  TRoot extends ElementType = typeof Root,
  TTitle extends ElementType = typeof Title,
  TDescription extends ElementType = typeof Description,
>({
  title,
  description,
  slots = {},
  slotProps = {},
}: CardProps<TRoot, TTitle, TDescription>) => {
  const {
    root: RootSlot = Root,
    title: TitleSlot = Title,
    description: DescriptionSlot = Description,
  } = slots;

  const {
    root: rootSlotProps,
    title: titleSlotProps,
    description: descriptionSlotProps,
  } = slotProps;

  return (
    <RootSlot {...rootSlotProps}>
      <TitleSlot {...titleSlotProps}>{title}</TitleSlot>

      <DescriptionSlot {...descriptionSlotProps}>{description}</DescriptionSlot>
    </RootSlot>
  );
};
