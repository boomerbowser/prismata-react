'use client';

/* FileInput, DropZone, Upload and UploadZone.
 *
 * Four catalogue entries over two ideas: choosing files, and watching them go.
 *
 * A drop zone is never the only way to choose a file. Dragging requires a
 * pointer, a steady hand and sight of both ends of the gesture, so it is an
 * enhancement over a button and never a replacement for one. Every surface here
 * contains a real `FileTrigger`, React Aria's, which wraps a hidden native input
 * so the platform's own file picker opens, with its recent files, its search and
 * its accessibility.
 *
 * Progress is a number as well as a bar. A bar alone says "something is
 * happening". The number says how much, which is what somebody waiting wants,
 * and a screen reader can read only the number. Prismata renders progress it is
 * told about and computes none, because an upload's state belongs to whatever is
 * doing the uploading.
 *
 * A drop surface has a dashed edge, the one place Prismata uses one. It marks the
 * boundary as a target and not a surface.
 */
import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import {
  Button as AriaButton, FileTrigger, DropZone as AriaDropZone, Text, isFileDropItem, type DropZoneProps as AriaDropZoneProps,
} from 'react-aria-components';
import { Glyph } from '../../icons/Glyph.js';
import { cx } from '../../styles/cx.js';
import { useMotion } from '../../motion/useMotion.js';
import { useChangeMotion } from '../../motion/useChangeMotion.js';
import { ListPresence, PresenceItem } from '../../motion/ListPresence.js';
import { Button } from '../Button/Button.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { ErrorText } from '../FormField/Message.js';
import styles from './FileInput.module.scss';

/** What the product knows about one file. Prismata renders it and computes none of it. */
export interface UploadedFile {
  id: string;
  name: string;
  /** Bytes. Shown in a readable unit. */
  size?: number;
  /** 0 to 1 while uploading; omit once it is done. */
  progress?: number;
  /** What went wrong. Announced, not only coloured. */
  error?: string;
  /** The upload finished. The row takes the success fill and says so. */
  complete?: boolean;
}

function readableSize(bytes: number): string {
  const units = ['B', 'kB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) { value /= 1000; unit += 1; }
  return `${value < 10 && unit > 0 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

export interface FileInputProps {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  /** Accepted types, as the platform picker understands them. */
  acceptedFileTypes?: readonly string[];
  allowsMultiple?: boolean;
  onSelect?: (files: FileList | null) => void;
  /** What the button says. */
  chooseLabel?: string;
  isDisabled?: boolean;
  className?: string;
  /** The files shown under the button, where the caller keeps them (`Upload` does). Left out, the input lists what was chosen. */
  files?: readonly UploadedFile[];
  onRemove?: (id: string) => void;
}

/**
 * A button that opens the platform's file picker. React Aria's `FileTrigger`
 * wraps a real input, so the picker is the system's, with its recent files, its
 * search and its own accessibility, and not a web imitation of one. Under it:
 * "No file chosen", or the files as rows, as the board draws it.
 */
export function FileInput({
  label, description, errorMessage, acceptedFileTypes, allowsMultiple = false,
  onSelect, chooseLabel = 'Choose file', isDisabled = false, files, onRemove, className,
}: FileInputProps): React.JSX.Element {
  const [chosen, setChosen] = useState<UploadedFile[]>([]);
  const shown = files ?? chosen;
  return (
    <div className={cx(styles['field'], className)} {...(isDisabled ? { 'data-disabled': true } : {})}>
      <span className={cx(styles['label'])}>{label}</span>
      <FileTrigger
        {...(acceptedFileTypes ? { acceptedFileTypes: [...acceptedFileTypes] } : {})}
        allowsMultiple={allowsMultiple}
        onSelect={(list) => {
          setChosen(list ? [...list].map((file, i) => ({ id: `${file.name}-${i}`, name: file.name, size: file.size })) : []);
          onSelect?.(list);
        }}
      >
        <Button isDisabled={isDisabled}><Glyph name="upload" size={20} />{chooseLabel}</Button>
      </FileTrigger>
      {shown.length === 0 ? (
        <span className={cx(styles['note'])}>No file chosen</span>
      ) : (
        <UploadedFiles
          files={shown}
          onRemove={onRemove ?? ((id) => { setChosen((all: UploadedFile[]) => all.filter((file: UploadedFile) => file.id !== id)); onSelect?.(null); })}
        />
      )}
      {description ? <span className={cx(styles['description'])}>{description}</span> : null}
      {errorMessage ? <ErrorText role="alert">{errorMessage}</ErrorText> : null}
    </div>
  );
}

export interface DropZoneProps extends Omit<FileInputProps, 'files' | 'onRemove'> {
  /** Called when files are dropped. Dropping and choosing reach the same place. */
  onDrop?: (files: FileList | null) => void;
  /** The message in the well. */
  children?: ReactNode;
  /** Files are on their way: the well shows the ring and says so. */
  isUploading?: boolean;
}

/**
 * A surface files can be dropped onto, always with a button as well. Dragging
 * needs a pointer, a steady hand and sight of both ends of the gesture, so it is
 * an enhancement over choosing and never a replacement.
 */
export function DropZone({
  label, description, errorMessage, acceptedFileTypes, allowsMultiple = false,
  onSelect, onDrop, chooseLabel = 'Drop files or browse', isDisabled = false, isUploading = false, children, className,
}: DropZoneProps): React.JSX.Element {
  /* The zone lifts with `drag-pickup` as files are carried over it and settles
     with `drag-settle` once they are dropped, a valid move completed. A drag
     that passes over and leaves gets no settle. */
  const [scope, play] = useMotion();

  /* What was dropped, delivered where choosing delivers it. Without this
     handler React Aria's zone accepts the gesture and discards the files. Types
     the picker would not offer are left out, and so is every file after the
     first when only one is allowed. */
  const receive = async (event: DropEvent): Promise<void> => {
    const deliver = onDrop ?? onSelect;
    const dropped = await Promise.all(event.items
      .filter(isFileDropItem)
      .filter((item) => !acceptedFileTypes || acceptedFileTypes.some((type) => accepts(type, item.type)))
      .map((item) => item.getFile()));
    const chosen = allowsMultiple ? dropped : dropped.slice(0, 1);
    if (chosen.length === 0) return;
    void play('drag-settle');
    if (!deliver || typeof DataTransfer === 'undefined') return;
    const list = new DataTransfer();
    for (const file of chosen) list.items.add(file);
    deliver(list.files);
  };

  return (
    <div className={cx(styles['field'], className)} {...(isDisabled ? { 'data-disabled': true } : {})}>
      <span className={cx(styles['label'])}>{label}</span>
      <AriaDropZone
        ref={scope as never}
        isDisabled={isDisabled}
        className={cx('pr-resin', styles['zone'])}
        onDropEnter={() => { void play('drag-pickup'); }}
        onDrop={(event) => { void receive(event); }}
        {...(errorMessage ? { 'data-prismata-signal': 'danger' } : {})}
        {...(isUploading ? { 'aria-busy': true } : {})}
      >
        <div className={cx(styles['well'])}>
          {/* The glyph, or the ring while files go (the board's held zone). */}
          <span aria-hidden="true" {...(isUploading ? { 'aria-busy': true } : {})}>{isUploading ? <span className="pr-loading-ring" /> : <Glyph name="upload" />}</span>
          {errorMessage ? <span role="alert" className={cx(styles['rejected'])}>{errorMessage}</span> : null}
          {isUploading ? (
            <Text slot="label">{children ?? 'Uploading'}</Text>
          ) : (
            /* The route that does not require a pointer: the message is the
               button, and a rejected drop still offers it. */
            <FileTrigger
              {...(acceptedFileTypes ? { acceptedFileTypes: [...acceptedFileTypes] } : {})}
              allowsMultiple={allowsMultiple}
              {...(onSelect ? { onSelect } : {})}
            >
              <AriaButton isDisabled={isDisabled} className={cx('pr-bare', styles['browse'])}>
                <Text slot="label">{children ?? chooseLabel}</Text>
              </AriaButton>
            </FileTrigger>
          )}
        </div>
      </AriaDropZone>
      {description ? <span className={cx(styles['description'])}>{description}</span> : null}
    </div>
  );
}

export interface UploadProps extends FileInputProps {
  /** The files and what is known about each. */
  files: readonly UploadedFile[];
}

/**
 * The list of what was chosen and how far each has got, without a chooser of its
 * own. `Upload` puts a `FileInput` above it, and `UploadZone` puts a `DropZone`
 * there instead. Neither renders the other and hides half of it.
 */
function UploadedFiles({ files, onRemove }: {
  files: readonly UploadedFile[];
  onRemove?: ((id: string) => void) | undefined;
}): React.JSX.Element {
  const statusId = useId();

  return (
    <>
      {files.length > 0 ? (
        <ul className={cx('pr-resin', styles['files'])}>
          {/* A file joins the list with `list-in` as it is chosen and leaves with
              `list-out` when it is removed. The files already there when the
              list first renders do neither. */}
          <ListPresence>
            {files.map((file) => (
              <PresenceItem
                key={file.id}
                room
                className={cx('pr-haze', styles['file'])}
                {...(file.progress !== undefined ? { 'aria-busy': true } : {})}
                {...(file.error ? { 'data-prismata-signal': 'danger' } : file.complete ? { 'data-prismata-signal': 'success' } : {})}
              >
                {file.progress !== undefined ? (
                  /* The board's held row: the ring where the glyph would be, the
                     number beside the name. The ring is the progressbar, so a
                     screen reader still reads the number. */
                  <MovingProgress
                    value={file.progress}
                    role="progressbar"
                    aria-label={`Uploading ${file.name}`}
                    aria-valuenow={Math.round(file.progress * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className={cx('pr-loading-ring', styles['ring'])}
                  />
                ) : null}
                <span className={cx(styles['fileName'])}>
                  {file.name}{file.progress !== undefined ? ` · ${Math.round(file.progress * 100)}%` : ''}
                </span>
                {file.size !== undefined ? (
                  <span className={cx(styles['fileSize'])}>{readableSize(file.size)}</span>
                ) : null}
                {file.error ? <span role="alert" className={cx(styles['error'])}>{file.error}</span> : null}
                {onRemove ? (
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => onRemove(file.id)}
                    className={cx(styles['remove'], 'pr-bare')}
                  >
                    <Glyph name="close" />
                  </button>
                ) : null}
              </PresenceItem>
            ))}
          </ListPresence>
        </ul>
      ) : null}
      {/* The arrival and completion of an upload are announced as well as drawn. */}
      <VisuallyHidden as="div" id={statusId} role="status" aria-live="polite">
        {files.filter((file) => file.progress === undefined && !file.error).length} of {files.length} uploaded
      </VisuallyHidden>
    </>
  );
}

/** A chooser with the list of what was chosen, and how far each has got. */
export function Upload({ files, onRemove, chooseLabel = 'Upload files', ...props }: UploadProps): React.JSX.Element {
  return <FileInput {...props} chooseLabel={chooseLabel} files={files} {...(onRemove ? { onRemove } : {})} />;
}

export type UploadZoneProps = UploadProps & { children?: ReactNode; isUploading?: boolean };

/**
 * The drop surface with the list beneath it.
 *
 * It does not compose `Upload`. Doing so with `label=""` leaves an empty `span`
 * in the accessibility tree, a second "Choose a file" button, a second copy of
 * the description, and a second `role="alert"` carrying the same error, so a
 * failure is announced twice. Both halves draw on the same list, and only the
 * drop surface carries the chooser.
 */
export function UploadZone({ files, onRemove, children, isUploading, ...props }: UploadZoneProps): React.JSX.Element {
  return (
    <div className={cx(styles['field'])}>
      <DropZone {...props} isUploading={isUploading ?? files.some((file) => file.progress !== undefined)}>{children}</DropZone>
      <UploadedFiles files={files} {...(onRemove ? { onRemove } : {})} />
    </div>
  );
}

/* A file's upload, marking each move of its progress with `progress-change`.
   The motion plays after the value is set, never in place of it, and not on the
   render that first shows the row. */
function MovingProgress({ value, ...props }: HTMLAttributes<HTMLDivElement> & { value: number }): React.JSX.Element {
  const scope = useChangeMotion(value, () => 'progress-change');
  return <div ref={scope as never} {...props} />;
}

type DropEvent = Parameters<NonNullable<AriaDropZoneProps['onDrop']>>[0];

/* The picker's rule for one accepted type against a dropped file's type:
   `image/*` accepts any image, and an exact type accepts itself. The picker
   matches extensions, since a drop carries a media type and not a name. */
function accepts(accepted: string, type: string): boolean {
  if (accepted.endsWith('/*')) return type.startsWith(accepted.slice(0, -1));
  return accepted === type || accepted.startsWith('.');
}
