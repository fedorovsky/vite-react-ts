# Инструкция: паттерн slots / slotProps в React + TypeScript

Используй эту инструкцию при создании и расширении компонентов проекта. Пример существующей реализации — `src/components/card/card.tsx`.

## 1. Определи публичные слоты

Слот — именованная часть компонента, которую потребитель может заменить или настроить.

- `slots` определяет, **какой компонент** отрисовать.
- `slotProps` определяет, **какие props** передать этому компоненту.
- Основной компонент отвечает за структуру, состояние и поведение.

Для `Card` используются слоты `root`, `title`, `description`. Добавляй слот только для части, которую действительно нужно настраивать извне. Имена в `slots` и `slotProps` должны совпадать.

Перед реализацией зафиксируй для каждого слота: компонент по умолчанию, допустимые props, владельца `children` и правила переопределения.

## 2. Подготовь компоненты по умолчанию

Каждый компонент слота должен принимать и передавать совместимые DOM-props на свой корневой элемент: `className`, `style`, обработчики событий, `aria-*`, `data-*`.

```tsx
import * as React from 'react';

type TitleProps = React.ComponentPropsWithoutRef<'h3'>;

export const Title = (props: TitleProps) => <h3 {...props} />;
```

При использовании `styled-components` передавай props на соответствующий styled-компонент, как в текущих `Root`, `Title` и `Description`. Не передавай служебные props основного компонента в DOM через общий spread.

## 3. Свяжи тип слота с его props

Используй отдельный generic для каждого заменяемого слота. Тип `slotProps.title` должен выводиться из выбранного `slots.title`, а без замены — из компонента по умолчанию.

Базовая форма API, соответствующая текущему `Card`:

```tsx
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
```

Единый тип `SlotProps` исключает `children` для всех слотов: содержимым управляет `Card`. `title` и `description` принимают `ReactNode`, поэтому поддерживают текст, JSX и `null`. Остальные props выводятся из выбранного компонента слота.

Здесь `Root`, `Title`, `Description` — импорты компонентов по умолчанию. Повтори те же generic-параметры на функции `Card`, чтобы сохранить вывод типов при использовании в JSX.

Не используй `any`, общий `Record<string, unknown>` или приведение типов для подавления ошибок совместимости.

### Ограничения базового API

`slotProps` и отдельные его поля опциональны. Поэтому такой API не гарантирует передачу обязательного prop кастомного компонента, если объект props слота целиком пропущен. Например, слот с обязательным `href: string` требует дополнительного контракта типов.

Кастомные слоты должны принимать содержимое типа `ReactNode`. Текущие generics не проверяют это ограничение: компоненты с более узким типом `children` требуют адаптера. `Omit` исключает исходный `children` из внешних props, а `children?: never` запрещает передавать содержимое через `slotProps`, включая заранее созданные объекты.

Если кастомные слоты имеют другие обязательные props, обеспечь обязательность соответствующего объекта `slotProps` условными типами либо используй адаптер, который сам передаёт необходимые значения. Не оборачивай все props в `Partial`: это скрывает реальные требования слота.

## 4. Выбери компоненты и передай props

Внутри компонента нормализуй отсутствующие объекты и выбери реализации по умолчанию:

```tsx
const { root: RootSlot = Root, title: TitleSlot = Title } = slots ?? {};
const { root: rootSlotProps, title: titleSlotProps } = slotProps ?? {};
```

Названия переменных компонентов должны начинаться с заглавной буквы. Передавай props каждого слота только соответствующему компоненту. Не изменяй полученные объекты.

```tsx
return (
  <RootSlot {...rootSlotProps}>
    <TitleSlot {...titleSlotProps}>
      {title}
    </TitleSlot>
  </RootSlot>
);
```

Это фрагмент рендера; `description` обрабатывай аналогично `title`.

## 5. Зафиксируй правила объединения

Порядок JSX-props определяет приоритет: последнее значение побеждает. Обычный spread не объединяет стили, классы и обработчики.

| Prop | Правило |
| --- | --- |
| Обычные props | Пользователь может переопределять значения по умолчанию, если это не ломает контракт компонента. |
| `className` | Объединяй внутренний и пользовательский классы. |
| `style` | Объединяй объекты; пользовательские значения имеют приоритет для совпадающих свойств. |
| Обработчики | Вызывай явно оба обработчика, если необходимо сохранить внутреннее поведение. |
| `children` | Задаёт основной компонент; передача через `slotProps` запрещена. |
| `ref` | Поддерживай только при явно определённом контракте передачи и объединения refs. |

Пример объединения props для конкретного DOM-слота:

```tsx
const { className, style, onClick, ...rest } = rootSlotProps ?? {};

return (
  <div
    {...rest}
    className={['card', className].filter(Boolean).join(' ')}
    style={{ padding: 16, ...style }}
    onClick={(event) => {
      onClick?.(event);
      if (!event.defaultPrevented) {
        // Внутреннее действие компонента.
      }
    }}
  >
    {children}
  </div>
);
```

В этом примере `rootSlotProps` имеет тип `React.ComponentPropsWithoutRef<'div'>`, а `children` — содержимое основного компонента. Для произвольного кастомного слота заранее согласуй сигнатуры обработчиков. Порядок вызова и возможность отмены через `preventDefault()` должны быть частью публичного контракта.

В `Card` содержимое корня — структура карточки, заголовка — `title`, описания — `description`. Запасного содержимого из `slotProps` нет. `null`, `undefined` и `false` не выводят содержимое, но сами обёртки слотов остаются.

## 6. Покажи потребителю оба сценария

Настройка стандартного слота:

```tsx
<Card
  title={<strong>Заголовок</strong>}
  description="Описание"
  slotProps={{ title: { className: 'accent' } }}
/>
```

Замена реализации слота:

```tsx
type CustomTitleProps = {
  children?: React.ReactNode;
  color?: 'red' | 'blue';
};

const CustomTitle = ({ children, color }: CustomTitleProps) => (
  <h3 style={{ color }}>{children}</h3>
);

<Card
  title="Заголовок"
  description="Описание"
  slots={{ title: CustomTitle }}
  slotProps={{ title: { color: 'blue' } }}
/>;
```

Объявляй кастомные компоненты вне функции рендера потребителя: создание нового типа компонента при каждом рендере может приводить к перемонтированию слота и потере его состояния.

## 7. Расширяй контракт только по необходимости

- Если props зависят от внутреннего состояния, добавь форму `slotProps.title: (ownerState) => props`. Типизируй `ownerState` и вычисляй props до объединения; не передавай его автоматически в DOM.
- Текущий `Card` использует `ComponentPropsWithoutRef` и не предоставляет refs через `slotProps`. Для поддержки refs отдельно спроектируй типизацию, передачу ref до целевого элемента и объединение внутреннего и внешнего refs.
- При замене семантического элемента сохраняй доступность: уровень заголовка, подписи, клавиатурное управление и фокус, если они относятся к этому слоту.
- Для изменения содержимого используй `title` и `description`, для настройки стилей — `slotProps`, для замены реализации — `slots`.

## 8. Проверь результат

Перед завершением реализации проверь:

- Компонент работает без `slots` и `slotProps`.
- Замена одного слота сохраняет остальные реализации по умолчанию.
- Props кастомного слота выводятся из его типа; недопустимые значения вызывают ошибку TypeScript.
- Обязательные props не теряются при пропуске объекта `slotProps`, если API заявляет поддержку таких слотов.
- `children` запрещён во всех `slotProps`, включая передачу через переменные; JSX в `title` и `description` поддерживается.
- Объединение классов, стилей и событий соответствует документации.
- Служебные props не попадают в DOM; семантика и доступность сохраняются.

Для изменений реализации запускай `npm run build` и принятые в проекте проверки. Проверки поведения добавляй для существенной логики объединения или взаимодействия; проверками типов закрепляй ограничения публичного API.
