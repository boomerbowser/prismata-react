'use client';

/* The colour family: ColorInput, ColorArea, ColorSlider, ColorWheel, ColorSwatch
 * and ColorSwatchPicker.
 *
 * One rule runs through all six, and the catalogue states it twice: colour is
 * never the only representation. A swatch carries its name as text. A field
 * keeps an editable text value. A picker announces the colour it moved to. Each
 * of these components has a colour as its whole subject, so none of them may
 * rely on colour alone.
 *
 * The thumb is the other shared concern. The catalogue gives the area, the
 * slider and the wheel a Resin thumb (R-A10), so it wears `.pr-resin`, a floating
 * plane over the gradient, and the colour beneath shows through it. React Aria
 * paints the picked colour on the thumb itself, as an inline background, which
 * would cover the Resin. It is handed on as `--pr-picked`, for forced colours to
 * draw.
 *
 * React Aria supplies the parsing, the channel arithmetic, the two linked sliders
 * inside a colour area and the announcements. What Prismata adds is the material
 * and the thumb.
 */
import { useId, useRef, useState, type ReactNode } from 'react';
import {
  ColorPicker as AriaColorPicker,
  ColorArea as AriaColorArea,
  ColorSlider as AriaColorSlider,
  ColorWheel as AriaColorWheel,
  ColorField, ColorSwatch as AriaColorSwatch,
  ColorSwatchPicker as AriaColorSwatchPicker, ColorSwatchPickerItem,
  Button, ColorThumb, Dialog, DialogTrigger, ListBox, ListBoxItem, SliderTrack, SliderOutput, ColorWheelTrack, Label, Input, Text,
  parseColor, type Color,
} from 'react-aria-components';
import prismataFlat from '@prismata/core/flat' with { type: 'json' };
import { cx } from '../../styles/cx.js';
import { declaredInvalid } from '../FormField/useInvalidMotion.js';
import { FieldGroupShell } from '../FormField/FieldShell.js';
import { OptionContent, optionClass } from '../FormField/OptionRow.js';
import { ArrivingPopover } from '../../overlays/ArrivingPopover.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { Glyph } from '../../icons/Glyph.js';
import { useChangeMotion, entered } from '../../motion/useChangeMotion.js';
import { ErrorText } from '../FormField/Message.js';
import styles from './ColorPicker.module.scss';

function toColour(colour: string | Color | undefined): Color | null {
  if (colour === undefined) return null;
  if (typeof colour !== 'string') return colour;
  try { return parseColor(colour); } catch { return null; }
}

/* The Resin thumb (R-A10). React Aria's default style paints the picked colour
   as the thumb's background; it moves to `--pr-picked`, and the thumb keeps the
   Resin fill. */
function pickedColour({ defaultStyle }: { defaultStyle: React.CSSProperties }): React.CSSProperties {
  /* React Aria spreads this over its default style, so the background is
     cleared here rather than left out. */
  return { backgroundColor: undefined, ['--pr-picked' as string]: defaultStyle.backgroundColor } as React.CSSProperties;
}

/* A swatch's colour is drawn over the chequerboard, not under it: React Aria
   paints it as the background colour, which every background image covers, so
   it moves to `--pr-swatch`, the top layer of the swatch's background. */
function swatchColour({ defaultStyle }: { defaultStyle: React.CSSProperties }): React.CSSProperties {
  return { backgroundColor: undefined, ['--pr-swatch' as string]: defaultStyle.backgroundColor } as React.CSSProperties;
}

function ResinThumb(): React.JSX.Element {
  return (
    <ColorThumb className={cx('pr-resin', styles['thumb'])} style={pickedColour}>
      <span className={cx(styles['picked'])} aria-hidden="true" />
    </ColorThumb>
  );
}

/* Prismata's own signature colour, read from the tokens and not typed in. A
   picker has to open on something, and a hex literal here would stop tracking
   the palette it came from. */
const flat = prismataFlat as unknown as {
  default: { palette: string };
  palettes: Record<string, { seed: string }>;
};
const DEFAULT_COLOUR = flat.palettes[flat.default.palette]!.seed;

export interface ColorInputColor {
  /** The colour, as the text the field takes when it is picked. */
  value: string;
  /** What the list calls it. Without a name the row reads as its hex value. */
  name?: string;
}

export interface ColorInputProps {
  label: ReactNode;
  /**
   * Colours to pick from. The field takes a chevron that opens them as a list,
   * and any other colour can still be typed.
   */
  colors?: readonly ColorInputColor[];
  placeholder?: string;
  description?: ReactNode;
  errorMessage?: ReactNode;
  value?: string | Color;
  defaultValue?: string | Color;
  onChange?: (value: Color | null) => void;
  isDisabled?: boolean;
  className?: string;
}

/**
 * A text value with a swatch beside it. The text is always editable. A picker
 * that can only be pointed at is unusable without a pointer, and unusable for
 * anybody who knows the hex they want. Given `colors`, it also opens a list of them.
 */
export function ColorInput({
  label, colors, placeholder, description, errorMessage, value, defaultValue, onChange, isDisabled = false, className,
}: ColorInputProps): React.JSX.Element {
  /* A colour field gives its swatch no colour (only a colour picker does), so
     the swatch is handed the field's committed value. */
  const [uncontrolled, setUncontrolled] = useState<Color | null>(() => toColour(defaultValue));
  const shown = value !== undefined ? toColour(value) : uncontrolled;
  const [isOpen, setOpen] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const hasList = Boolean(colors?.length) && !isDisabled;

  /* Typing and picking both end here, so the field, its swatch and the list's
     check always agree. */
  const set = (next: Color | null): void => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };
  return (
    <ColorField
      value={shown}
      onChange={set}
      isDisabled={isDisabled}
      {...declaredInvalid(undefined, errorMessage)}
      className={cx(styles['field'], className)}
    >
      {({ isInvalid }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
        <div ref={shellRef}>
          {/* The shell dips while its list is open. */}
          <FieldGroupShell isInvalid={isInvalid} {...(isOpen ? { state: 'dipped' } : {})} className={cx(styles['shell'], 'pr-field-shell block')}>
            <AriaColorSwatch {...(shown ? { color: shown } : { 'data-empty': '' })} className={cx(styles['swatch'])} style={swatchColour} />
            <Input className={cx(styles['control'], colors?.length ? styles['withTrigger'] : undefined)} {...(placeholder ? { placeholder } : {})} />
            {colors?.length ? (
              <Button isDisabled={!hasList} aria-label="Show colours" className={cx(styles['trigger'], 'pr-bare')}><Glyph name="chevron" /></Button>
            ) : null}
          </FieldGroupShell>
        </div>
        {colors?.length ? (
          <ArrivingPopover recipe="menu-in" exit="menu-out" triggerRef={shellRef} className={cx(styles['popover'], 'pr-frost')}>
            <Dialog aria-label="Colours" className={cx(styles['dialog'])}>
              <ColourList colors={colors} chosen={shown} onPick={(next) => { set(next); setOpen(false); }} />
            </Dialog>
          </ArrivingPopover>
        ) : null}
      </DialogTrigger>
      {description ? (
        <Text slot="description" className={cx(styles['description'])}>{description}</Text>
      ) : null}
      {errorMessage ? <ErrorText role="alert">{errorMessage}</ErrorText> : null}
      </>
      )}
    </ColorField>
  );
}

/* The list, as every select's: rows of text, and a check on the field's own colour. The row
   is text because colour alone is never the representation. */
function ColourList({ colors, chosen, onPick }: {
  colors: readonly ColorInputColor[];
  chosen: Color | null;
  onPick: (next: Color) => void;
}): React.JSX.Element {
  const hex = chosen?.toString('hex');
  const current = colors.find((colour) => toColour(colour.value)?.toString('hex') === hex);
  return (
    <DrawnScroll maxBlockSize="40vh">
      {(viewport) => (
        <ListBox
          aria-label="Colours"
          autoFocus
          selectionMode="single"
          /* Picking the colour already chosen keeps it and closes the list. */
          disallowEmptySelection
          selectedKeys={current ? [current.value] : []}
          onSelectionChange={(keys) => {
            const next = keys === 'all' ? null : toColour([...keys].map(String)[0]);
            if (next) onPick(next);
          }}
          className={cx(viewport.className, styles['list'])}
        >
          {colors.map((colour) => (
            <ListBoxItem
              key={colour.value}
              id={colour.value}
              textValue={colour.name ?? colour.value}
              className={(state) => optionClass(styles['option'], state)}
            >
              {({ isSelected }) => (
                <OptionContent isSelected={isSelected} checkClassName={styles['check']}>{colour.name ?? colour.value}</OptionContent>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      )}
    </DrawnScroll>
  );
}

/* Each of the three surfaces below works on its own as well as inside a
   `ColorPicker`, because the catalogue lists them as separate components. React
   Aria throws without a value when there is no picker above to inherit one
   from. */
interface StandaloneColour {
  value?: string | Color;
  defaultValue?: string | Color;
  onChange?: (value: Color) => void;
}

export interface ColorAreaProps extends StandaloneColour {
  /** Which two channels the area moves. Defaults to saturation and brightness. */
  xChannel?: 'saturation' | 'hue' | 'red' | 'green' | 'blue';
  yChannel?: 'brightness' | 'saturation' | 'red' | 'green' | 'blue';
  className?: string;
}

/** Two linked sliders in a plane. Each axis announces its own value. */
export function ColorArea({
  xChannel = 'saturation', yChannel = 'brightness', value, defaultValue, onChange, className,
}: ColorAreaProps): React.JSX.Element {
  /* The same conversion `ColorSlider` does. An area's two channels have to
     exist in the colour it is given. Handed `#7338EF`, which is RGB, it would
     ask an RGBColor for its saturation and React Aria would throw
     `Unknown color channel: saturation`. That is a render-time throw in a
     browser, which unit tests do not see. */
  const resolvedValue = inSpaceFor(xChannel, value);
  const resolvedDefault = inSpaceFor(xChannel, defaultValue);

  return (
    <AriaColorArea
      xChannel={xChannel}
      yChannel={yChannel}
      {...(resolvedValue !== undefined ? { value: resolvedValue } : {})}
      {...(resolvedDefault !== undefined ? { defaultValue: resolvedDefault } : {})}
      {...(onChange ? { onChange } : {})}
      className={cx(styles['area'], className)}
    >
      <ResinThumb />
    </AriaColorArea>
  );
}

export interface ColorSliderProps extends StandaloneColour {
  /** Which channel. Named in the label, and in the announcement. */
  channel: 'hue' | 'saturation' | 'brightness' | 'lightness' | 'alpha' | 'red' | 'green' | 'blue';
  label?: ReactNode;
  className?: string;
}

/* A colour only has the channels of the space it is in. `#7338EF` is RGB and
   has no hue, so a hue slider handed a hex throws instead of converting. Most
   colours are written as hex, so the conversion happens here. Otherwise the
   component would work only when passed a value in a format nobody writes by
   hand. */
const SPACE_FOR_CHANNEL = {
  hue: 'hsb', saturation: 'hsb', brightness: 'hsb',
  lightness: 'hsl',
  red: 'rgb', green: 'rgb', blue: 'rgb',
} as const;

function inSpaceFor(
  channel: ColorSliderProps['channel'] | NonNullable<ColorAreaProps['xChannel']>,
  colour: string | Color | undefined,
): Color | undefined {
  if (colour === undefined) return undefined;
  const parsed = typeof colour === 'string' ? parseColor(colour) : colour;
  const space = SPACE_FOR_CHANNEL[channel as keyof typeof SPACE_FOR_CHANNEL];
  /* Alpha exists in every space, so a colour carrying it is left alone. */
  return space ? parsed.toFormat(space) : parsed;
}

/** One channel, as a track. The value announces in that channel's own units. */
export function ColorSlider({
  channel, label, value, defaultValue, onChange, className,
}: ColorSliderProps): React.JSX.Element {
  const resolvedValue = inSpaceFor(channel, value);
  const resolvedDefault = inSpaceFor(channel, defaultValue);

  return (
    <AriaColorSlider
      channel={channel}
      {...(resolvedValue !== undefined ? { value: resolvedValue } : {})}
      {...(resolvedDefault !== undefined ? { defaultValue: resolvedDefault } : {})}
      {...(onChange ? { onChange } : {})}
      className={cx(styles['field'], className)}
    >
      {/* The board's head: the label, and the channel's reading at the end. */}
      <div className={cx(styles['header'])}>
        {label ? <Label className={cx(styles['label'])}>{label}</Label> : null}
        <SliderOutput className={cx(styles['output'])} />
      </div>
      <SliderTrack className={cx(styles['track'])}>
        <ResinThumb />
      </SliderTrack>
    </AriaColorSlider>
  );
}

export interface ColorWheelProps extends StandaloneColour {
  /** Outer diameter in px. */
  size?: number;
  className?: string;
}

/** Hue as a ring, in degrees, wrapping at 360. */
export function ColorWheel({
  size = 192, value, defaultValue, onChange, className,
}: ColorWheelProps): React.JSX.Element {
  return (
    <AriaColorWheel
      outerRadius={size / 2}
      innerRadius={0}
      {...(value !== undefined ? { value } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      {...(onChange ? { onChange } : {})}
      className={cx(styles['wheel'], className)}
    >
      <ColorWheelTrack className={cx(styles['wheelTrack'])} />
      <ResinThumb />
    </AriaColorWheel>
  );
}

export interface ColorSwatchProps {
  color: string | Color;
  /** The colour's name. Required: colour cannot be the only carrier. */
  name: string;
  className?: string;
}

/** One colour, with its name as text beside it. */
export function ColorSwatch({ color, name, className }: ColorSwatchProps): React.JSX.Element {
  return (
    <span className={cx(styles['standaloneRow'], className)}>
      <AriaColorSwatch color={color} className={cx(styles['swatch'], styles['standalone'])} style={swatchColour} />
      {/* The name is content, not a tooltip or a title. */}
      <span className={cx(styles['name'])}>{name}</span>
    </span>
  );
}

export interface ColorSwatchPickerProps {
  label: ReactNode;
  /** The palette offered, each with the name it is announced by. */
  colors: readonly { value: string; name: string }[];
  value?: string | Color;
  defaultValue?: string | Color;
  onChange?: (value: Color) => void;
  className?: string;
}

/** A listbox of swatches. Arrow keys move; the chosen one is announced by name. */
export function ColorSwatchPicker({
  label, colors, value, defaultValue, onChange, className,
}: ColorSwatchPickerProps): React.JSX.Element {
  return (
    <div className={cx(styles['field'], className)}>
      <span className={cx(styles['label'])}>{label}</span>
      <AriaColorSwatchPicker
        {...(value !== undefined ? { value } : {})}
        {...(defaultValue !== undefined ? { defaultValue } : {})}
        {...(onChange ? { onChange } : {})}
        className={cx(styles['swatchGrid'])}
      >
        {colors.map((colour) => (
          <ColorSwatchPickerItem
            key={colour.value}
            color={colour.value}
            /* The name, not the hex. "#7338EF" is not something anybody
               recognises as a colour. */
            aria-label={colour.name}
            className={cx('pr-swatch', styles['swatchOption'])}
          >
            {({ isSelected }) => <PickedSwatch isSelected={isSelected} />}
          </ColorSwatchPickerItem>
        ))}
      </AriaColorSwatchPicker>
    </div>
  );
}

export interface ColorPickerProps {
  label: ReactNode;
  defaultValue?: string;
  onChange?: (value: Color) => void;
  className?: string;
}

/** The whole surface: an area, a hue slider and an editable text value. */
export function ColorPicker({
  label, defaultValue = DEFAULT_COLOUR, onChange, className,
}: ColorPickerProps): React.JSX.Element {
  /* Held in HSB, not in the space the hex parsed to.
     
     Every child of this picker reads an HSB channel (the area moves saturation
     and brightness, the slider moves hue), and `parseColor('#7338EF')` returns
     an RGBColor, which has none of them. React Aria throws on the first render
     instead of converting. Converting once here covers all three children.
     Converting in each child would leave them disagreeing about the current
     colour as soon as one of them changed it. `toString('hex')` still works from
     HSB, so a consumer reading the value back sees no difference. */
  const [colour, setColour] = useState<Color>(() => parseColor(defaultValue).toFormat('hsb'));
  const groupId = useId();

  return (
    <AriaColorPicker
      value={colour}
      onChange={(next) => { setColour(next); onChange?.(next); }}
    >
      <div className={cx(styles['field'], className)} role="group" aria-labelledby={groupId}>
        <span id={groupId} className={cx(styles['label'])}>{label}</span>
        <ColorArea />
        <ColorSlider channel="hue" />
        {/* Always editable and always present. The text is the representation
            that does not depend on seeing the colour.

            The field needs its own name. The picker's caption is a `span`
            heading a group, so it labels the group and not the input inside it,
            and without `aria-label` the hex field has no accessible name. It is
            "Hexadecimal value" instead of the picker's label, because inside a
            group already announced as "Accent", a field called "Accent" tells
            the listener nothing new. */}
        <ColorField className={cx(styles['field'])} aria-label="Hexadecimal value">
          {({ isInvalid }) => (
            <FieldGroupShell isInvalid={isInvalid} className={cx(styles['shell'], 'pr-field-shell block')}>
              <AriaColorSwatch className={cx(styles['swatch'])} style={swatchColour} />
              <Input className={cx(styles['control'])} />
            </FieldGroupShell>
          )}
        </ColorField>
      </div>
    </AriaColorPicker>
  );
}

/* The swatch inside a picker option. It plays `selection` when its option
   becomes the chosen colour, and not on the render that opens the picker with
   one already chosen. React Aria hands the option's state to a render function,
   so the motion is on the swatch and not on the option around it. */
function PickedSwatch({ isSelected }: { isSelected: boolean }): React.JSX.Element {
  const scope = useChangeMotion(isSelected, entered('selection'));
  return <AriaColorSwatch ref={scope as never} className={cx(styles['optionFill'])} style={swatchColour} />;
}
