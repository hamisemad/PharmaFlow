import { T, useLanguage } from "../i18n/LanguageProvider";
import { useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";

import type { RootState, AppDispatch } from "../store/store";
import {
    addSupplier,
    updateSupplier,
    deleteSupplier,
} from "../store/suppliersSlice";

import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Table from "../components/common/Table";

import type { Supplier } from "../types/supplier";

// -----------------------------
// Validation
// -----------------------------

const supplierSchema = z.object({
    name: z.string().trim().min(1, "Supplier name is required"),
    phone: z.string().trim(),
    address: z.string().trim(),
    notes: z.string().trim(),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

const emptyFormValues: SupplierFormData = {
    name: "",
    phone: "",
    address: "",
    notes: "",
};

// -----------------------------
// Suppliers Page
// -----------------------------

function SuppliersPage() {
    const { t } = useLanguage();
    const dispatch = useDispatch<AppDispatch>();

    const suppliers = useSelector(
        (state: RootState) => state.suppliers.items
    );

    const purchases = useSelector(
        (state: RootState) => state.purchases.items
    );

    const [searchQuery, setSearchQuery] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editingSupplier, setEditingSupplier] =
        useState<Supplier | null>(null);

    const [supplierToDelete, setSupplierToDelete] =
        useState<Supplier | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<SupplierFormData>({
        resolver: zodResolver(supplierSchema),
        defaultValues: emptyFormValues,
    });

    // -----------------------------
    // Modal helpers
    // -----------------------------

    const closeModal = () => {
        reset(emptyFormValues);
        setEditingSupplier(null);
        setIsModalOpen(false);
    };

    const openAddModal = () => {
        reset(emptyFormValues);
        setEditingSupplier(null);
        setIsModalOpen(true);
    };

    // -----------------------------
    // Edit supplier
    // -----------------------------

    const handleEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);

        reset({
            name: supplier.name,
            phone: supplier.phone,
            address: supplier.address,
            notes: supplier.notes,
        });

        setIsModalOpen(true);
    };

    // -----------------------------
    // Add / update supplier
    // -----------------------------

    const handleSaveSupplier = (data: SupplierFormData) => {
        const supplierData: Supplier = {
            id: editingSupplier?.id ?? `supplier-${Date.now()}`,
            name: data.name,
            phone: data.phone,
            address: data.address,
            notes: data.notes,
        };

        if (editingSupplier) {
            dispatch(updateSupplier(supplierData));
        } else {
            dispatch(addSupplier(supplierData));
        }

        closeModal();
    };

    // -----------------------------
    // Purchase invoice references
    // -----------------------------

    const getInvoiceCount = (supplierId: string) =>
        purchases.filter(
            (invoice) => invoice.supplierId === supplierId
        ).length;

    // -----------------------------
    // Delete supplier
    // -----------------------------

    const handleDeleteSupplier = () => {
        if (!supplierToDelete) return;

        const invoiceCount = getInvoiceCount(supplierToDelete.id);

        // Never delete a supplier linked to purchase invoices.
        if (invoiceCount > 0) {
            alert(
                t(
                    "This supplier cannot be deleted because it is linked to purchase invoices."
                )
            );

            setSupplierToDelete(null);
            return;
        }

        dispatch(deleteSupplier(supplierToDelete.id));
        setSupplierToDelete(null);
    };

    // -----------------------------
    // Search
    // -----------------------------

    const query = searchQuery.toLowerCase().trim();

    const filteredSuppliers = suppliers.filter((supplier) =>
        [
            supplier.name,
            supplier.phone,
            supplier.address,
        ].some((value) => value?.toLowerCase().includes(query))
    );

    // -----------------------------
    // Table columns
    // -----------------------------

    const columns = [
        {
            key: "name" as keyof Supplier,
            header: t("Supplier"),
            render: (supplier: Supplier) => (
                <div>
                    <p className="font-medium text-slate-800">
                        {supplier.name}
                    </p>

                    {supplier.notes && (
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                            {supplier.notes}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: "phone" as keyof Supplier,
            header: t("Phone"),
            render: (supplier: Supplier) => (
                <span className="text-slate-600">
                    {supplier.phone || "—"}
                </span>
            ),
        },
        {
            key: "address" as keyof Supplier,
            header: t("Address"),
            render: (supplier: Supplier) => (
                <span className="text-slate-600">
                    {supplier.address || "—"}
                </span>
            ),
        },
        {
            key: "id" as keyof Supplier,
            header: t("Purchase Invoices"),
            render: (supplier: Supplier) => (
                <span className="font-medium text-slate-700">
                    {getInvoiceCount(supplier.id)}
                </span>
            ),
        },
        {
            key: "actions" as keyof Supplier,
            header: t("Actions"),
            render: (supplier: Supplier) => {
                const isUsed = getInvoiceCount(supplier.id) > 0;

                return (
                    <div className="inline-flex items-center gap-1">
                        <button
                            type="button"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-emerald-600"
                            aria-label={`${t("Edit")} ${supplier.name}`}
                            onClick={(event) => {
                                event.stopPropagation();
                                handleEdit(supplier);
                            }}
                        >
                            <Pencil size={18} />
                        </button>

                        <button
                            type="button"
                            disabled={isUsed}
                            title={
                                isUsed
                                    ? t(
                                          "Cannot delete a supplier linked to purchase invoices"
                                      )
                                    : t("Delete supplier")
                            }
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                            aria-label={`${t("Delete")} ${supplier.name}`}
                            onClick={(event) => {
                                event.stopPropagation();
                                setSupplierToDelete(supplier);
                            }}
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                );
            },
        },
    ];

    // -----------------------------
    // Page UI
    // -----------------------------

    return (
        <section className="space-y-6">

            {/* Page Actions */}
            <div className="flex justify-end">
                <Button onClick={openAddModal}>
                    <Plus size={18} className="me-2" />
                    <T text="Add Supplier" />
                </Button>
            </div>

            {/* Search */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="relative max-w-md">
                    <Search
                        size={18}
                        className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <Input
                        placeholder={t("Search suppliers...")}
                        value={searchQuery}
                        onChange={(event) =>
                            setSearchQuery(event.target.value)
                        }
                        className="ps-10 leading-5"
                    />
                </div>
            </div>

            {/* Suppliers Table */}
            <div>
                <Table
                    columns={columns}
                    data={filteredSuppliers}
                    getRowKey={(supplier) => supplier.id}
                />

                {filteredSuppliers.length === 0 && (
                    <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                            <Search size={22} className="text-slate-400" />
                        </div>

                        <p className="mt-3 font-semibold text-slate-700">
                            {t(
                                searchQuery
                                    ? "No suppliers found"
                                    : "No suppliers yet"
                            )}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            {t(
                                searchQuery
                                    ? "Try searching with a different name or phone number."
                                    : "Add your first supplier to get started."
                            )}
                        </p>
                    </div>
                )}
            </div>

            {/* Add / Edit Supplier Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">
                                    <T
                                        text={
                                            editingSupplier
                                                ? "Edit Supplier"
                                                : "Add Supplier"
                                        }
                                    />
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    <T
                                        text={
                                            editingSupplier
                                                ? "Update the supplier's contact details."
                                                : "Register a new supplier for your pharmacy."
                                        }
                                    />
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                aria-label={t("Close modal")}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit(handleSaveSupplier)}>
                            <div className="grid gap-4 p-6">

                                {/* Supplier Name */}
                                <div>
                                    <label
                                        htmlFor="supplier-name"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        <T text="Supplier Name *" />
                                    </label>

                                    <Input
                                        id="supplier-name"
                                        placeholder={t("Enter supplier name")}
                                        {...register("name")}
                                    />

                                    {errors.name?.message && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {t(errors.name.message)}
                                        </p>
                                    )}
                                </div>

                                {/* Phone */}
                                <div>
                                    <label
                                        htmlFor="supplier-phone"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        <T text="Phone Number" />
                                    </label>

                                    <Input
                                        id="supplier-phone"
                                        placeholder={t("Enter phone number")}
                                        {...register("phone")}
                                    />
                                </div>

                                {/* Address */}
                                <div>
                                    <label
                                        htmlFor="supplier-address"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        <T text="Address" />
                                    </label>

                                    <Input
                                        id="supplier-address"
                                        placeholder={t("Enter supplier address")}
                                        {...register("address")}
                                    />
                                </div>

                                {/* Notes */}
                                <div>
                                    <label
                                        htmlFor="supplier-notes"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        <T text="Notes" />
                                    </label>

                                    <textarea
                                        id="supplier-notes"
                                        rows={3}
                                        placeholder={t("Additional information...")}
                                        {...register("notes")}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                    />
                                </div>

                                {/* Form Actions */}
                                <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={closeModal}
                                    >
                                        <T text="Cancel" />
                                    </Button>

                                    <Button type="submit">
                                        <T
                                            text={
                                                editingSupplier
                                                    ? "Save Changes"
                                                    : "Add Supplier"
                                            }
                                        />
                                    </Button>
                                </div>

                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {supplierToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                            <Trash2 className="text-red-600" size={22} />
                        </div>

                        <h2 className="text-lg font-semibold text-slate-900">
                            <T text="Delete Supplier" />
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            <T text="Are you sure you want to delete" />{" "}
                            <span className="font-semibold text-slate-700">
                                {supplierToDelete.name}
                            </span>
                            <T text="? This action cannot be undone." />
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setSupplierToDelete(null)}
                            >
                                <T text="Cancel" />
                            </Button>

                            <Button
                                type="button"
                                variant="danger"
                                onClick={handleDeleteSupplier}
                            >
                                <T text="Delete" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}

        </section>
    );
}

export default SuppliersPage;