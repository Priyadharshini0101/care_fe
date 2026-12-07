import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { SkullIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { toast } from "sonner";

import CriticalActionConfirmationDialog from "@/components/Common/CriticalActionConfirmationDialog";

import { navigate } from "@/lib/router/navigate";
import { getRouter } from "@/lib/router/routerRef";
import { UserReadMinimal } from "@/types/user/user";
import userApi from "@/types/user/userApi";
import mutate from "@/Utils/request/mutate";

interface ConfirmDialogProps {
  user: UserReadMinimal;
  trigger?: React.ReactNode;
  isOwnAccount?: boolean;
}

const CONFIRMATION_TEXT = "Delete Account";

const UserDeleteDialog = (props: ConfirmDialogProps) => {
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);

  const goBackMultiple = (fallback?: string, steps = 2) => {
    const router = getRouter();

    if (router.history.canGoBack()) {
      for (let i = 0; i < steps; i++) {
        router.history.back();
      }
      return;
    }

    navigate({ href: fallback ?? "/", replace: true });
  };

  const { mutate: deleteUser, isPending } = useMutation({
    mutationFn: mutate(userApi.delete, {
      pathParams: { username: props.user.username || "" },
    }),
    onSuccess: () => {
      toast.success(t("user_deleted_successfully"));
      setOpen(false);
      goBackMultiple("/");
    },
    onError: () => {
      setOpen(false);
    },
  });

  return (
    <CriticalActionConfirmationDialog
      trigger={
        props.trigger ?? (
          <Button variant="destructive" type="button">
            <Trash2Icon />
            {t("delete_account")}
          </Button>
        )
      }
      title={t("verify_account_deletion_request")}
      description={
        <>
          <p>{t("are_you_sure_you_want_to_delete_this_account")}</p>
          <p>
            <Trans
              i18nKey="delete_account_this_action_is_permanent_and_cannot_be_undone"
              components={{ strong: <strong className="font-semibold" /> }}
            />
          </p>
        </>
      }
      confirmationText={CONFIRMATION_TEXT}
      actionButtonText={t(
        props.isOwnAccount ? "delete_my_account" : "delete_account",
      )}
      onConfirm={() => deleteUser()}
      isLoading={isPending}
      open={open}
      onOpenChange={setOpen}
      icon={<SkullIcon className="size-4 text-red-500" />}
    />
  );
};

export default UserDeleteDialog;
