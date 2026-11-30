import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  InputGroup,
} from "@blueprintjs/core";
import { useId, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  type ApiKeyExpiration,
  DEFAULT_API_KEY_EXPIRATION,
  getExpirationSeconds,
  isApiKeyExpiration,
} from "@/components/settings/api-keys/api-key-expirations";
import { ApiKeyExpiryToggle } from "@/components/settings/api-keys/api-key-expiry-toggle";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import useCreateApiKey from "@/hooks/mutations/api-key/use-create-api-key";
import { toast } from "@/lib/toast";
import type { CreateApiKeyResponse } from "@/types/api-key";

type FormValues = {
  name: string;
  expiresIn: ApiKeyExpiration;
};

type CreateApiKeyDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: (data: CreateApiKeyResponse) => void;
};

export function CreateApiKeyDialog({
  open,
  onClose,
  onSuccess,
}: CreateApiKeyDialogProps) {
  const { t } = useTranslation();
  const { mutateAsync: createApiKey, isPending } = useCreateApiKey();
  const expiresLabelId = useId();

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("settings:apiKey.createDialog.validation.nameRequired"))
          .min(3, t("settings:apiKey.createDialog.validation.nameShort")),
        expiresIn: z.custom<ApiKeyExpiration>(isApiKeyExpiration),
      }),
    [t],
  );

  const form = useForm<FormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: { name: "", expiresIn: DEFAULT_API_KEY_EXPIRATION },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createApiKey({
        name: data.name,
        expiresIn: getExpirationSeconds(data.expiresIn),
      });
      form.reset();
      onSuccess(result);
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:apiKey.createDialog.failedCreate"),
      );
    }
  };

  const handleClose = () => {
    if (isPending) return;
    form.reset();
    onClose();
  };

  return (
    <Dialog
      isOpen={open}
      onClose={handleClose}
      title={t("settings:apiKey.createDialog.title")}
      aria-describedby="create-api-key-desc"
      style={{ maxWidth: 448 }}
    >
      <p id="create-api-key-desc">
        {t("settings:apiKey.createDialog.description")}
      </p>
      <Form {...form}>
        <form
          id="create-api-key-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <DialogBody className="space-y-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("settings:apiKey.createDialog.nameLabel")}
                  </FormLabel>
                  <FormControl>
                    <InputGroup
                      inputRef={field.ref}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder={t(
                        "settings:apiKey.createDialog.namePlaceholder",
                      )}
                      disabled={isPending}
                      fill
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    {t("settings:apiKey.createDialog.nameDescription")}
                  </FormDescription>
                  <FormMessage className="font-normal text-destructive-foreground text-xs" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="expiresIn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel id={expiresLabelId}>
                    {t("settings:apiKey.createDialog.expirationLabel")}
                  </FormLabel>
                  <ApiKeyExpiryToggle
                    labelledBy={expiresLabelId}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                  />
                </FormItem>
              )}
            />
          </DialogBody>
          <DialogFooter
            actions={
              <>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleClose}
                  disabled={isPending}
                >
                  {t("common:actions.cancel")}
                </Button>
                <Button
                  type="submit"
                  form="create-api-key-form"
                  intent="primary"
                  loading={isPending}
                  disabled={isPending}
                >
                  {isPending
                    ? t("settings:apiKey.createDialog.creating")
                    : t("settings:apiKey.createDialog.create")}
                </Button>
              </>
            }
          />
        </form>
      </Form>
    </Dialog>
  );
}