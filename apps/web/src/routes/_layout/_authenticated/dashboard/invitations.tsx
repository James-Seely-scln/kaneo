import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  Mail,
  X,
  UserXIcon,
  UserCheckIcon,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/common/layout";
import PageTitle from "@/components/page-title";
import { Button, Spinner, Tag } from "@blueprintjs/core";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePendingInvitations } from "@/hooks/queries/invitation/use-pending-invitations";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { formatDateMedium } from "@/lib/format";
import { toast } from "@/lib/toast";

export const Route = createFileRoute(
  "/_layout/_authenticated/dashboard/invitations",
)({
  component: InvitationsPage,
});

function InvitationsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: invitations = [], isLoading } = usePendingInvitations();
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const handleAcceptInvitation = async (
    invitationId: string,
    organizationId: string,
  ) => {
    setAcceptingId(invitationId);
    try {
      const { data, error } = await authClient.organization.acceptInvitation({
        invitationId,
      });

      if (error) {
        toast.error(error.message || t("invitations:toast.acceptError"));
        return;
      }

      await authClient.organization.setActive({
        organizationId: data?.invitation.organizationId || organizationId,
      });

      toast.success(t("invitations:toast.acceptSuccess"), {
        icon: UserCheckIcon,
      });

      await queryClient.invalidateQueries({
        queryKey: ["invitations", "pending"],
      });

      navigate({
        to: "/dashboard/workspace/$workspaceId",
        params: {
          workspaceId: data?.invitation.organizationId || organizationId,
        },
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("invitations:toast.acceptError"),
      );
    } finally {
      setAcceptingId(null);
    }
  };

  const handleRejectInvitation = async (invitationId: string) => {
    setRejectingId(invitationId);
    try {
      const { error } = await authClient.organization.rejectInvitation({
        invitationId,
      });

      if (error) {
        toast.error(error.message || t("invitations:toast.rejectError"));
        return;
      }

      toast.success(t("invitations:toast.rejectSuccess"), { icon: UserXIcon });

      await queryClient.invalidateQueries({
        queryKey: ["invitations", "pending"],
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("invitations:toast.rejectError"),
      );
    } finally {
      setRejectingId(null);
    }
  };

  const getExpiryStatus = (
    expiresAt: string,
  ): {
    label: string;
    tagProps: { intent?: "danger"; minimal?: boolean } | null;
    isUrgent: boolean;
  } => {
    const expiryDate = new Date(expiresAt);
    const now = new Date();
    const daysDiff = Math.ceil(
      (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    const formattedDate = formatDateMedium(expiresAt);

    if (daysDiff <= 1) {
      return {
        label: `${formattedDate}`,
        tagProps: { intent: "danger" },
        isUrgent: true,
      };
    }
    if (daysDiff <= 3) {
      return {
        label: `${formattedDate}`,
        tagProps: { minimal: true },
        isUrgent: true,
      };
    }
    return {
      label: formattedDate,
      tagProps: null,
      isUrgent: false,
    };
  };

  return (
    <>
      <PageTitle title={t("invitations:pageTitle")} />
      <Layout>
        <Layout.Header>
          <div className="flex items-center gap-1 w-full">
            <SidebarTrigger className="-ml-1 h-6 w-6" />
            <div className="mx-1.5 h-2.5 w-px bg-border" />
            <h1 className="text-xs text-card-foreground">
              {t("invitations:pendingInvitations")}
            </h1>
          </div>
        </Layout.Header>
        <Layout.Content>
          <div className="p-6 space-y-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Spinner size={20} />
              </div>
            ) : invitations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted/50 mb-4">
                  <Mail className="h-8 w-8 text-muted-foreground/60" />
                </div>
                <h3 className="text-base font-semibold mb-2">
                  {t("invitations:noPendingTitle")}
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  {t("invitations:noPendingDescription")}
                </p>
              </div>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b">
                      <TableHead className="font-semibold">
                        {t("invitations:table.workspace")}
                      </TableHead>
                      <TableHead className="font-semibold">
                        {t("invitations:table.invitedBy")}
                      </TableHead>
                      <TableHead className="font-semibold">
                        {t("invitations:table.expires")}
                      </TableHead>
                      <TableHead className="w-[100px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invitations.map((invitation) => {
                      const expiryStatus = getExpiryStatus(
                        invitation.expiresAt,
                      );
                      const isAccepting = acceptingId === invitation.id;
                      const isRejecting = rejectingId === invitation.id;
                      const isProcessing = isAccepting || isRejecting;

                      return (
                        <TableRow
                          key={invitation.id}
                          className={cn(
                            expiryStatus.tagProps?.intent === "danger" &&
                            "bg-destructive/5",
                          )}
                        >
                          <TableCell className="font-medium">
                            {invitation.workspaceName}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {invitation.inviterName}
                          </TableCell>
                          <TableCell>
                            {expiryStatus.isUrgent && expiryStatus.tagProps ? (
                              <Tag
                                {...expiryStatus.tagProps}
                                className="text-xs font-normal"
                              >
                                {expiryStatus.label}
                              </Tag>
                            ) : (
                              <span className="text-sm text-muted-foreground">
                                {expiryStatus.label}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="minimal"
                                size="small"
                                loading={isAccepting}
                                icon={<CheckCircle />}
                                onClick={() =>
                                  handleAcceptInvitation(
                                    invitation.id,
                                    invitation.workspaceId,
                                  )
                                }
                                disabled={isProcessing}
                                className="h-7 w-7 p-0"
                              />
                              <Button
                                variant="minimal"
                                size="small"
                                loading={isRejecting}
                                icon={<X />}
                                onClick={() =>
                                  handleRejectInvitation(invitation.id)
                                }
                                disabled={isProcessing}
                                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </Layout.Content>
      </Layout>
    </>
  );
}