"use client";

import React, { useState } from "react";
import { StaffMemberRecord } from "../types";
import {
  inviteStaffAction,
  updateStaffRoleAction,
  toggleStaffStatusAction,
  removeStaffAction,
} from "../actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  UserPlus,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trash2,
  Power,
  Edit2,
  X,
} from "lucide-react";
import { Role } from "@/lib/auth";

interface StaffManagerProps {
  slug: string;
  staff: StaffMemberRecord[];
}

export function StaffManager({ slug, staff: initialStaff }: StaffManagerProps) {
  const [staff, setStaff] = useState<StaffMemberRecord[]>(initialStaff);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"manager" | "cashier" | "waiter">("cashier");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingRoleMember, setEditingRoleMember] = useState<StaffMemberRecord | null>(null);
  const [selectedRole, setSelectedRole] = useState<"manager" | "cashier" | "waiter">("cashier");

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const clearMessages = () => {
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  // Invite Handler
  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsSubmitting(true);

    const res = await inviteStaffAction(slug, {
      email: inviteEmail,
      role: inviteRole,
    });
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(`Invitation dispatched to ${inviteEmail}.`);
      setShowInviteModal(false);
      setInviteEmail("");
      setTimeout(() => window.location.reload(), 1500);
    } else {
      setErrorMsg(res.error || "Failed to invite staff member.");
    }
  };

  // Role Update Handler
  const handleUpdateRole = async () => {
    if (!editingRoleMember) return;
    clearMessages();
    setIsSubmitting(true);

    const res = await updateStaffRoleAction(slug, {
      membershipId: editingRoleMember.id,
      role: selectedRole,
    });
    setIsSubmitting(false);

    if (res.success) {
      setStaff((prev) =>
        prev.map((m) => (m.id === editingRoleMember.id ? { ...m, role: selectedRole } : m))
      );
      setSuccessMsg("Staff role updated successfully.");
      setEditingRoleMember(null);
    } else {
      setErrorMsg(res.error || "Failed to update staff role.");
    }
  };

  // Toggle Active/Inactive Status
  const handleToggleStatus = async (member: StaffMemberRecord) => {
    clearMessages();
    const newStatus = !member.is_active;

    const res = await toggleStaffStatusAction(slug, {
      membershipId: member.id,
      isActive: newStatus,
    });

    if (res.success) {
      setStaff((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, is_active: newStatus } : m))
      );
      setSuccessMsg(
        `Staff member ${newStatus ? "reactivated" : "deactivated"} successfully.`
      );
    } else {
      setErrorMsg(res.error || "Failed to update member status.");
    }
  };

  // Remove Staff Member
  const handleRemove = async (member: StaffMemberRecord) => {
    if (
      !confirm(
        `Are you sure you want to remove ${member.email} from your restaurant team?`
      )
    ) {
      return;
    }

    clearMessages();
    const res = await removeStaffAction(slug, member.id);

    if (res.success) {
      setStaff((prev) => prev.filter((m) => m.id !== member.id));
      setSuccessMsg("Staff member removed.");
    } else {
      setErrorMsg(res.error || "Failed to remove staff member.");
    }
  };

  const renderRoleBadge = (role: Role) => {
    switch (role) {
      case "owner":
        return <Badge variant="primary">Owner (Full Admin)</Badge>;
      case "manager":
        return <Badge variant="success">Manager</Badge>;
      case "cashier":
        return <Badge variant="secondary">Counter Cashier</Badge>;
      case "waiter":
        return <Badge variant="outline">Service Waiter</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Alerts */}
      {successMsg && (
        <div className="p-4 rounded-[10px] bg-success/10 border border-success/20 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
          <p className="text-sm text-success font-medium">{successMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-[10px] bg-danger/10 border border-danger/20 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <p className="text-sm text-danger font-medium">{errorMsg}</p>
        </div>
      )}

      {/* Header card with action */}
      <Card className="p-6">
        <CardHeader className="p-0 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Restaurant Team & Operational Roles
            </CardTitle>
            <CardDescription className="mt-1">
              Control staff permissions: POS counter operation, live kitchen dispatch, reports, and billing.
            </CardDescription>
          </div>

          <Button
            onClick={() => {
              clearMessages();
              setShowInviteModal(true);
            }}
            className="shrink-0"
          >
            <UserPlus className="w-4 h-4 mr-1.5" />
            <span>Invite Team Member</span>
          </Button>
        </CardHeader>

        <CardContent className="p-0 pt-4 border-t border-line/60">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-muted font-medium">
                  <th className="pb-2.5">Staff Email</th>
                  <th className="pb-2.5">Operational Role</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5">Joined Date</th>
                  <th className="pb-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/40">
                {staff.map((member) => (
                  <tr key={member.id} className="hover:bg-bg/50">
                    <td className="py-3 font-semibold text-ink">{member.email}</td>
                    <td className="py-3">{renderRoleBadge(member.role)}</td>
                    <td className="py-3">
                      {member.is_active ? (
                        <span className="inline-flex items-center gap-1.5 text-success font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-muted font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-muted" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-muted tabular-nums">
                      {new Date(member.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 text-right">
                      {member.role !== "owner" ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              clearMessages();
                              setEditingRoleMember(member);
                              setSelectedRole(
                                member.role === "manager" || member.role === "waiter"
                                  ? member.role
                                  : "cashier"
                              );
                            }}
                            title="Edit Role"
                            className="p-1.5 text-muted hover:text-ink hover:bg-bg rounded-[6px] transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(member)}
                            title={member.is_active ? "Deactivate" : "Activate"}
                            className="p-1.5 text-muted hover:text-ink hover:bg-bg rounded-[6px] transition-colors cursor-pointer"
                          >
                            <Power
                              className={`w-3.5 h-3.5 ${
                                member.is_active ? "text-success" : "text-danger"
                              }`}
                            />
                          </button>

                          <button
                            onClick={() => handleRemove(member)}
                            title="Remove Member"
                            className="p-1.5 text-muted hover:text-danger hover:bg-danger/10 rounded-[6px] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted font-normal italic">
                          Primary Owner
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Role Matrix Reference Card */}
      <Card className="p-5">
        <h3 className="text-sm font-bold text-ink mb-2">Role Capabilities Reference</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-[8px] bg-bg border border-line/60 space-y-1">
            <span className="font-bold text-ink block">Manager</span>
            <p className="text-muted text-[11px]">
              Menu editing, dining tables, inventory tracking, sales reports, kitchen order dispatch, and customer billing.
            </p>
          </div>

          <div className="p-3 rounded-[8px] bg-bg border border-line/60 space-y-1">
            <span className="font-bold text-ink block">Counter Cashier</span>
            <p className="text-muted text-[11px]">
              Counter POS terminal, creating staff takeaway/dine-in orders, settling bills, and printing thermal receipts.
            </p>
          </div>

          <div className="p-3 rounded-[8px] bg-bg border border-line/60 space-y-1">
            <span className="font-bold text-ink block">Service Waiter</span>
            <p className="text-muted text-[11px]">
              Live order display viewing, order item fulfillment status updates, and waiter call acknowledgments.
            </p>
          </div>
        </div>
      </Card>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-[12px] shadow-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-base font-bold text-ink">Invite New Team Member</h3>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Team Member Email Address *
                </label>
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="cashier@yourcafe.in"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Assigned Operational Role *
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as "manager" | "cashier" | "waiter")
                  }
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="cashier">Counter Cashier (POS & Billing)</option>
                  <option value="manager">Manager (Menu, Tables, POS & Reports)</option>
                  <option value="waiter">Service Waiter (Live Orders Only)</option>
                </select>
              </div>

              <div className="p-3 rounded-[8px] bg-bg border border-line text-[11px] text-muted">
                An invitation email will be dispatched with instructions to access this restaurant station.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowInviteModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      Sending Invite...
                    </>
                  ) : (
                    "Send Team Invitation"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {editingRoleMember && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-[12px] shadow-lg max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-base font-bold text-ink">Change Role</h3>
              <button
                onClick={() => setEditingRoleMember(null)}
                className="text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted">
              Updating operational role for <span className="font-semibold text-ink">{editingRoleMember.email}</span>:
            </p>

            <div>
              <select
                value={selectedRole}
                onChange={(e) =>
                  setSelectedRole(e.target.value as "manager" | "cashier" | "waiter")
                }
                disabled={isSubmitting}
                className="w-full px-3 py-2 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="cashier">Counter Cashier (POS & Billing)</option>
                <option value="manager">Manager (Menu, Tables, POS & Reports)</option>
                <option value="waiter">Service Waiter (Live Orders Only)</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingRoleMember(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="button" onClick={handleUpdateRole} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Role"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
