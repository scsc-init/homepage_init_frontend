import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type {
  Control,
  FieldErrors,
  SubmitHandler,
  UseFormHandleSubmit,
  UseFormRegister,
} from 'react-hook-form';
import TextInput from '@/components/form-control/TextInput';
import EditorInput from '@/components/form-control/EditorInput';
import DropdownInput from '@/components/form-control/DropdownInput';
import ToggleInput from '@/components/form-control/ToggleInput';
import ButtonInput from '@/components/form-control/ButtonInput';
import TextListInput from '@/components/form-control/TextListInput';
import type { IgKind } from '@/app/(ig)/components/detail/types';
import type { IgFormValues } from '@/app/(ig)/components/editor/types';
import styles from './IgEditorPage.module.css';

type IgFormProps = {
  kind: IgKind;
  register: UseFormRegister<IgFormValues>;
  control: Control<IgFormValues>;
  handleSubmit: UseFormHandleSubmit<IgFormValues>;
  onSubmit: SubmitHandler<IgFormValues>;
  editorKey: number;
  isCreate: boolean;
  errors?: FieldErrors<IgFormValues>;
  afterFields?: ReactNode;
  submitDisabled?: boolean;
};

export default function IgForm({
  kind,
  register,
  control,
  handleSubmit,
  onSubmit,
  editorKey,
  isCreate,
  errors,
  afterFields,
  submitDisabled,
}: IgFormProps) {
  const t = useTranslations('Ig');
  const kindLabel = t(`kind.${kind}`);

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit(onSubmit)(e);
      }}
    >
      <TextInput
        label={t('name', { kind: kindLabel })}
        placeholder={t(`titlePlaceholder.${kind}`)}
        register={register}
        name="title"
        requiredIndicator
        requiredMessage={t('requiredField')}
        errorMessage={errors?.title?.message}
      />
      <TextInput
        label={t('description', { kind: kindLabel })}
        placeholder={t(`descriptionPlaceholder.${kind}`)}
        register={register}
        name="description"
        requiredIndicator
        requiredMessage={t('requiredField')}
        errorMessage={errors?.description?.message}
      />
      <EditorInput
        label={t('introduction', { kind: kindLabel })}
        control={control}
        name="editor"
        editorKey={editorKey}
      />
      <TextListInput
        label={t('websiteLabel')}
        name="websites"
        register={register}
        control={control}
        inputKey="url"
        alignItemsWithInput
      />
      <DropdownInput
        label={t('admission')}
        name="is_rolling_admission"
        options={{
          always: t('admissionAlways'),
          during_recruiting: t('admissionRecruiting', { kind: kindLabel }),
          never: t('admissionNever'),
        }}
        control={control}
      />
      {!isCreate ? (
        <ToggleInput label={t('extend')} name="should_extend" control={control} />
      ) : null}
      {afterFields ? <div className={styles.afterFields}>{afterFields}</div> : null}

      <ButtonInput isSubmit={true} disabled={submitDisabled}>
        {t(isCreate ? 'create' : 'editHeading', { kind: kindLabel })}
      </ButtonInput>
    </form>
  );
}
