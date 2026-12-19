import { T, useLanguage } from "../i18n/LanguageProvider";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";
import {
    addCustomer,
    deleteCustomer,
    updateCustomer,
} from "../store/customersSlice";
import Table from "../components/common/Table";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { Search, Plus, Users, X, Trash2, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Customer } from "../types/customer";
import { calculateCustomerBalance } from "../utils/customerBalance";

// Validation Schema
const customerSchema = z.object({
    name: z.string().trim().min(1, "Customer name is required"),
    phone: z.string().trim().min(1, "Phone number is required"),
    address: z.string(),
    notes: z.string(),

    creditLimit: z
        .number()
        .min(0, "Credit limit cannot be negative"),

    paymentPeriodDays: z
        .number()
        .int("Payment period must be a whole number")
        .min(0, "Payment period cannot be negative"),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

function CustomersPage() {
    const { t } = useLanguage();
    const dispatch = useDispatch<AppDispatch>();

    const customers = useSelector(
        (state: RootState) => state.customers.items
    );

    const transactions = useSelector(
        (state: RootState) => state.customerTransactions.items
    );

    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [customerToDelete, setCustomerToDelete] = useState<string | null>(
        null
    );

    const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(
        null
    );

    const navigate = useNavigate();

    // React Hook Form
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CustomerFormValues>({
        resolver: zodResolver(customerSchema),
        defaultValues: {
            name: "",
            phone: "",
            address: "",
            notes: "",
            creditLimit: 0,
            paymentPeriodDays: 30,
        },
    });

    // Add / Edit Customer
    const onSubmit = (values: CustomerFormValues) => {
        const now = new Date().toISOString();

        if (customerToEdit) {
            dispatch(
                updateCustomer({
                    ...customerToEdit,
                    name: values.name,
                    phone: values.phone,
                    address: values.address,
                    notes: values.notes,
                    creditLimit: values.creditLimit,
                    paymentPeriodDays: values.paymentPeriodDays,
                    updatedAt: now,
                })
            );
        } else {
            dispatch(
                addCustomer({
                    id: crypto.randomUUID(),
                    name: values.name,
                    phone: values.phone,
                    address: values.address,
                    notes: values.notes,
                    creditLimit: values.creditLimit,
                    paymentPeriodDays: values.paymentPeriodDays,
                    createdAt: now,
                    updatedAt: now,
                })
            );
        }

        reset();
        setCustomerToEdit(null);
        setIsModalOpen(false);
    };

    // Search
    const filteredCustomers = customers.filter((customer) => {
        const search = searchTerm.toLowerCase().trim();

        return (
            customer.name.toLowerCase().includes(search) ||
            customer.phone.includes(searchTerm.trim())
        );
    });

    // Delete Customer
    const handleDeleteCustomer = () => {
        if (!customerToDelete) return;

        dispatch(deleteCustomer(customerToDelete));
        setCustomerToDelete(null);
    };

    // Edit Customer
    const handleEditCustomer = (customer: Customer) => {
        setCustomerToEdit(customer);

        reset({
            name: customer.name,
            phone: customer.phone,
            address: customer.address,
            notes: customer.notes,
            creditLimit: customer.creditLimit ?? 0,
            paymentPeriodDays: customer.paymentPeriodDays ?? 30,
        });

        setIsModalOpen(true);
    };

    // Close Customer Modal
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCustomerToEdit(null);
        reset();
    };

    return (
        <div className="space-y-6">

            {/* Customers Overview */}
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-emerald-100 p-3">
                        <Users className="text-emerald-600" size={24} />
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            <T text="Total Customers" />
                        </p>

                        <p className="text-2xl font-bold text-slate-800">
                            {customers.length}
                        </p>
                    </div>
                </div>

                <Button
                    onClick={() => {
                        setCustomerToEdit(null);
                        reset();
                        setIsModalOpen(true);
                    }}
                >
                    <Plus size={18} className="me-2" />
                    <T text="Add Customer" />
                </Button>
            </div>

            {/* Search */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="relative">
                    <Search
                        size={18}
                        className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <Input
                        placeholder={t("Search by customer name or phone...")}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="ps-10 leading-5"
                    />
                </div>
            </div>

            {/* Customers Table */}
            <div>
                <Table
                    columns={[
                        {
                            key: "name",
                            header: t("Customer Name"),
                            render: (customer) => (
                                <span className="font-medium text-slate-800">
                                    {customer.name}
                                </span>
                            ),
                        },
                        {
                            key: "phone",
                            header: t("Phone"),
                        },
                        {
                            key: "address",
                            header: t("Address"),
                        },
                        {
                            key: "id",
                            header: t("Balance"),
                            render: (customer) => {
                                const balance = calculateCustomerBalance(
                                    customer.id,
                                    transactions
                                );

                                return (
                                    <span
                                        className={`font-medium ${balance > 0
                                            ? "text-red-600"
                                            : balance < 0
                                                ? "text-emerald-600"
                                                : "text-slate-700"
                                            }`}
                                    >
                                        {balance.toFixed(2)} <T text="EGP" />
                                    </span>
                                );
                            },
                        },
                        {
                            key: "id",
                            header: t("Actions"),
                            render: (customer) => (
                                <div className="inline-flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditCustomer(customer);
                                        }}
                                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                                        title={t("Edit customer")}
                                        aria-label={`${t("Edit customer")} ${customer.name}`}
                                    >
                                        <Pencil size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setCustomerToDelete(customer.id);
                                        }}
                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                                        title={t("Delete customer")}
                                        aria-label={`${t("Delete customer")} ${customer.name}`}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ),
                        },
                    ]}
                    data={filteredCustomers}
                    getRowKey={(customer) => customer.id}
                    onRowClick={(customer) =>
                        navigate(`/customers/${customer.id}`)
                    }
                />

                {/* Empty State */}
                {filteredCustomers.length === 0 && (
                    <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                        <Users
                            size={40}
                            className="mx-auto text-slate-300"
                        />

                        <h3 className="mt-3 font-semibold text-slate-700">
                            {t(
                                searchTerm
                                    ? "No customers found"
                                    : "No customers yet"
                            )}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {t(
                                searchTerm
                                    ? "Try searching with a different name or phone number."
                                    : "Add your first customer to get started."
                            )}
                        </p>
                    </div>
                )}
            </div>

            {/* Add / Edit Customer Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 p-3 sm:p-4">

                    <div className="flex min-h-full items-center justify-center">

                        <div className="my-4 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">

                            {/* Modal Header */}
                            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-6">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-800">
                                        <T
                                            text={
                                                customerToEdit
                                                    ? "Edit Customer"
                                                    : "Add Customer"
                                            }
                                        />
                                    </h2>

                                    <p className="text-sm text-slate-500">
                                        <T text="Enter customer information." />
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                    aria-label={t("Close customer modal")}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Modal Form */}
                            <form
                                onSubmit={handleSubmit(onSubmit)}
                                className="flex min-h-0 flex-1 flex-col"
                            >

                                {/* Scrollable Form Content */}
                                <div className="min-h-0 flex-1 overflow-y-auto space-y-4 p-4 sm:p-6">

                                    {/* Name */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            <T text="Customer Name *" />
                                        </label>

                                        <Input
                                            placeholder={t("Enter customer name")}
                                            {...register("name")}
                                        />

                                        {errors.name?.message && (
                                            <p className="mt-1 text-sm text-red-500">
                                                {t(errors.name.message)}
                                            </p>
                                        )}
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            <T text="Phone Number *" />
                                        </label>

                                        <Input
                                            placeholder={t("Enter phone number")}
                                            {...register("phone")}
                                        />

                                        {errors.phone?.message && (
                                            <p className="mt-1 text-sm text-red-500">
                                                {t(errors.phone.message)}
                                            </p>
                                        )}
                                    </div>

                                    {/* Address */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            <T text="Address" />
                                        </label>

                                        <Input
                                            placeholder={t("Enter address (optional)")}
                                            {...register("address")}
                                        />
                                    </div>

                                    {/* Notes */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            <T text="Notes" />
                                        </label>

                                        <textarea
                                            placeholder={t("Additional notes...")}
                                            rows={3}
                                            {...register("notes")}
                                            className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                                        />
                                    </div>

                                    {/* Credit Settings */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                        {/* Credit Limit */}
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                <T text="Credit Limit (EGP)" />
                                            </label>

                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder={t("0.00")}
                                                {...register("creditLimit", {
                                                    valueAsNumber: true,
                                                })}
                                            />

                                            {errors.creditLimit?.message && (
                                                <p className="mt-1 text-sm text-red-500">
                                                    {t(errors.creditLimit.message)}
                                                </p>
                                            )}

                                            <p className="mt-1 text-xs text-slate-500">
                                                <T text="Maximum amount this customer is allowed to owe." />
                                            </p>
                                        </div>

                                        {/* Payment Period */}
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                <T text="Payment Period (Days)" />
                                            </label>

                                            <Input
                                                type="number"
                                                min="0"
                                                step="1"
                                                placeholder={t("30")}
                                                {...register("paymentPeriodDays", {
                                                    valueAsNumber: true,
                                                })}
                                            />

                                            {errors.paymentPeriodDays?.message && (
                                                <p className="mt-1 text-sm text-red-500">
                                                    {t(errors.paymentPeriodDays.message)}
                                                </p>
                                            )}

                                            <p className="mt-1 text-xs text-slate-500">
                                                <T text="Default number of days allowed to pay outstanding credit." />
                                            </p>
                                        </div>

                                    </div>

                                </div>

                                {/* Modal Footer */}
                                <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 bg-white p-4 sm:px-6">

                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={handleCloseModal}
                                    >
                                        <T text="Cancel" />
                                    </Button>

                                    <Button type="submit">
                                        <T
                                            text={
                                                customerToEdit
                                                    ? "Save Changes"
                                                    : "Add Customer"
                                            }
                                        />
                                    </Button>

                                </div>

                            </form>

                        </div>

                    </div>

                </div>
            )}

            {/* Delete Customer Confirmation Modal */}
            {customerToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">

                        {/* Icon */}
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                            <Trash2 className="text-red-600" size={22} />
                        </div>

                        {/* Content */}
                        <h2 className="text-lg font-semibold text-slate-800">
                            <T text="Delete Customer" />
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            <T text="Are you sure you want to delete this customer? This action cannot be undone." />
                        </p>

                        {/* Actions */}
                        <div className="mt-6 flex justify-end gap-3">
                            <Button
                                variant="secondary"
                                onClick={() => setCustomerToDelete(null)}
                            >
                                <T text="Cancel" />
                            </Button>

                            <Button
                                variant="danger"
                                onClick={handleDeleteCustomer}
                            >
                                <T text="Delete" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CustomersPage;