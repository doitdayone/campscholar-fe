"use client";

import type React from "react";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Loader2,
  LockKeyhole,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/core/common/dialog";
import { Input } from "@/components/core/common/input";
import { Label } from "@/components/core/common/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";

// Add the Toaster and useToast import
import { Toaster } from "@/components/core/common/toaster";
import { useToast } from "@/components/core/common/use-toast";
import {
  AccountResponse,
  useCreateAccountMutation,
  useDeleteAccountMutation,
  useGetAllAccountsQuery,
  useRestoreAccountMutation,
} from "@/store/queries/admin";

interface CreateUserRequest {
  name: string;
  code: string;
  email: string;
  role: number;
  initialPassword?: string;
}

const roles = [
  { label: "Student", value: "0" },
  { label: "Supporter", value: "1" },
  { label: "Instructor", value: "2" },
  { label: "Admin", value: "3" },
];

export default function AdminAccountManagement() {
  const { toast } = useToast();
  const [createAccount] = useCreateAccountMutation();
  const [deleteAccount] = useDeleteAccountMutation();
  const [restoreAccount] = useRestoreAccountMutation();

  const [filters, setFilters] = useState({
    name: "",
    code: "",
    email: "",
    status: "all",
  });

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [sort, setSort] = useState({ field: "name", asc: true });

  const accountQueryParams = useMemo(
    () => ({
      pageSize: pagination.pageSize,
      pageIndex: pagination.pageIndex,
      sortField: sort.field,
      asc: sort.asc,
      accountFilter: {
        name: filters.name || undefined,
        code: filters.code || undefined,
        email: filters.email || undefined,
        isDeleted:
          filters.status === "all"
            ? undefined
            : filters.status === "deleted"
              ? true
              : false,
      },
    }),
    [pagination, sort, filters],
  );

  const { data: accountsData, refetch } =
    useGetAllAccountsQuery(accountQueryParams);

  const accounts = accountsData?.result?.items ?? [];
  const totalItems = accountsData?.result?.total ?? 0;

  const [selectedAccount, setSelectedAccount] =
    useState<AccountResponse | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateUserRequest>({
    name: "",
    code: "",
    email: "",
    role: 0,
    initialPassword: "",
  });

  const [formErrors, setFormErrors] = useState<{
    name?: string;
    code?: string;
    email?: string;
    role?: string;
  }>({});

  // Add function to handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when field is edited
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Add function to validate form
  const validateForm = (): boolean => {
    const errors: {
      name?: string;
      code?: string;
      email?: string;
      role?: string;
    } = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!formData.code.trim()) {
      errors.code = "Code is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid";
    }

    if (formData.role === undefined || formData.role === null) {
      errors.role = "Role is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Add function to handle form submission
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createAccount(formData).unwrap();

      if (response.success) {
        refetch();
        toast({
          title: "Account created",
          description: `Successfully created account for ${formData.name}`,
        });

        // Reset form and close dialog
        setFormData({
          name: "",
          code: "",
          email: "",
          role: 0,
          initialPassword: "",
        });
        setCreateDialogOpen(false);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to create account.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add function to reset form when dialog closes
  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      // Reset form data and errors when closing
      setFormData({
        name: "",
        code: "",
        email: "",
        role: 0,
        initialPassword: "",
      });
      setFormErrors({});
    }
    setCreateDialogOpen(open);
  };

  // Handle delete
  const handleDelete = (account: AccountResponse) => {
    setSelectedAccount(account);
    setDeleteDialogOpen(true);
  };

  // Handle restore
  const handleRestore = (account: AccountResponse) => {
    setSelectedAccount(account);
    setRestoreDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedAccount) return;

    try {
      await deleteAccount({ code: selectedAccount.code }).unwrap();
      toast({
        title: "Account deleted",
        description: `${selectedAccount.name} has been marked as deleted.`,
      });
    } catch (error) {
      toast({
        title: "Delete failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }

    setDeleteDialogOpen(false);
    refetch();
  };

  const confirmRestore = async () => {
    if (!selectedAccount) return;

    try {
      await restoreAccount({ code: selectedAccount.code }).unwrap();
      toast({
        title: "Account restored",
        description: `${selectedAccount.name} has been restored.`,
      });
    } catch (error) {
      toast({
        title: "Restore failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }

    setRestoreDialogOpen(false);
    refetch();
  };

  const handleSort = (field: keyof AccountResponse) => {
    if (sort.field === field) {
      setSort((prev) => ({ ...prev, asc: !prev.asc }));
    } else {
      setSort({ field, asc: false });
    }
  };

  const totalPages = Math.ceil((totalItems || 0) / pagination.pageSize);

  // Update the return statement to include the theme toggle button
  return (
    <div className="container mx-auto space-y-6 py-6 transition-colors duration-200">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Account Management</h1>
        <div className="flex items-center gap-2">
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Account
          </Button>
        </div>
      </div>

      {/* Filter Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-xl">
            <span>Filters</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setFilters({
                  name: "",
                  code: "",
                  email: "",
                  status: "all",
                })
              }
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="name-filter">Name</Label>
              <Input
                id="name-filter"
                placeholder="Filter by name"
                value={filters.name}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, name: e.target.value }));
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code-filter">Code</Label>
              <Input
                id="code-filter"
                placeholder="Filter by code"
                value={filters.code}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, code: e.target.value }));
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-filter">Email</Label>
              <Input
                id="email-filter"
                placeholder="Filter by email"
                value={filters.email}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, email: e.target.value }));
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status-filter">Status</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => {
                  setFilters((prev) => ({ ...prev, status: value }));
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
              >
                <SelectTrigger id="status-filter">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="deleted">Deleted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Section */}
      <Card>
        <CardContent className="pt-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Name
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort("name")}
                      className="ml-1 h-4 p-0"
                    >
                      {sort.field === "name" ? (
                        sort.asc === true ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUp className="h-4 w-4 opacity-30" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>
                    Email
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort("email")}
                      className="ml-1 h-4 p-0"
                    >
                      {sort.field === "email" ? (
                        sort.asc === true ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUp className="h-4 w-4 opacity-30" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>
                    Status
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort("isDeleted")}
                      className="ml-1 h-4 p-0"
                    >
                      {sort.field === "isDeleted" ? (
                        sort.asc === true ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUp className="h-4 w-4 opacity-30" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account: AccountResponse) => (
                  <TableRow
                    key={account.id}
                    className={
                      account.isDeleted ? "italic text-muted-foreground" : ""
                    }
                  >
                    <TableCell>{account.name}</TableCell>
                    <TableCell>{account.code}</TableCell>
                    <TableCell>{account.email}</TableCell>
                    <TableCell>{account.role}</TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          account.isDeleted
                            ? "bg-destructive/10 text-destructive"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {account.isDeleted ? "Deleted" : "Active"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {account.isDeleted ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestore(account)}
                          >
                            <RotateCcw className="h-4 w-4" />
                            <span className="sr-only">Restore</span>
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(account)}
                          >
                            <LockKeyhole className="h-4 w-4" />
                            <span className="sr-only">Lock</span>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Label htmlFor="per-page">Per page</Label>
              <Select
                value={pagination.pageSize.toString()}
                onValueChange={(value) => {
                  setPagination((prev) => ({
                    ...prev,
                    pageSize: parseInt(value),
                    pageIndex: 0,
                  }));
                }}
              >
                <SelectTrigger id="per-page" className="w-[80px]">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    pageIndex: Math.max(0, prev.pageIndex - 1),
                  }))
                }
                disabled={pagination.pageIndex === 0}
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="sr-only">Previous</span>
              </Button>
              <span className="text-sm">
                Page {pagination.pageIndex + 1} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    pageIndex: Math.min(totalPages - 1, prev.pageIndex + 1),
                  }))
                }
                disabled={pagination.pageIndex >= totalPages - 1}
              >
                <ChevronRight className="h-4 w-4" />
                <span className="sr-only">Next</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the account for{" "}
              {selectedAccount?.name}? This will mark the account as deleted but
              won't permanently remove it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                confirmDelete();
                setDeleteDialogOpen(false);
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Confirmation Dialog */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Restore</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore the account for{" "}
              {selectedAccount?.name}? This will make the account active again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRestoreDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                confirmRestore();
                setRestoreDialogOpen(false);
              }}
            >
              Restore
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Account Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Account</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new user account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateAccount}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                  className={formErrors.name ? "border-destructive" : ""}
                />
                {formErrors.name && (
                  <p className="text-xs text-destructive">{formErrors.name}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="code">
                  Code <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  placeholder="Enter user code"
                  className={formErrors.code ? "border-destructive" : ""}
                />
                {formErrors.code && (
                  <p className="text-xs text-destructive">{formErrors.code}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  className={formErrors.email ? "border-destructive" : ""}
                />
                {formErrors.email && (
                  <p className="text-xs text-destructive">{formErrors.email}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="role">
                  Role <span className="text-destructive">*</span>
                </Label>
                <Select
                  name="role"
                  value={formData.role.toString()}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, role: parseInt(value) }));
                    if (formErrors.role) {
                      setFormErrors((prev) => ({ ...prev, role: undefined }));
                    }
                  }}
                >
                  <SelectTrigger
                    id="role"
                    className={formErrors.role ? "border-destructive" : ""}
                  >
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.role && (
                  <p className="text-xs text-destructive">{formErrors.role}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="initialPassword">
                  Initial Password{" "}
                  <span className="text-xs text-muted-foreground">
                    (Optional)
                  </span>
                </Label>
                <Input
                  id="initialPassword"
                  name="initialPassword"
                  type="password"
                  value={formData.initialPassword}
                  onChange={handleInputChange}
                  placeholder="Leave blank to auto-generate"
                />
                <p className="text-xs text-muted-foreground">
                  If left blank, a random password will be generated.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add the Toaster component at the end */}
      <Toaster />
    </div>
  );
}
