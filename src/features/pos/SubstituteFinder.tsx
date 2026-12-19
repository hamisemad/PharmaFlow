import { useMemo, useState } from "react";
import {
    X,
    Search,
    Pill,
    AlertTriangle,
    Info,
    Package,
    ArrowLeftRight,
} from "lucide-react";

import type {
    Medicine,
    IngredientStrength,
} from "../../types/medicine.ts";

type SubstituteFinderProps = {
    medicine: Medicine;
    medicines: Medicine[];
    getAvailableQuantity: (medicineId: string) => number;
    onSelect: (medicine: Medicine) => void;
    onClose: () => void;
};

type MatchLevel = "strong" | "possible" | "insufficient";

type SubstituteMatch = {
    medicine: Medicine;
    level: MatchLevel;
    differences: string[];
};

function normalizeName(value: string) {
    return value.trim().toLowerCase();
}

// Compare active ingredient names without depending on their order.
function haveSameIngredients(a: Medicine, b: Medicine) {
    const ingredientsA = a.activeIngredients
        .map(normalizeName)
        .filter(Boolean)
        .sort();

    const ingredientsB = b.activeIngredients
        .map(normalizeName)
        .filter(Boolean)
        .sort();

    if (!ingredientsA.length || !ingredientsB.length) {
        return false;
    }

    return (
        ingredientsA.length === ingredientsB.length &&
        ingredientsA.every(
            (ingredient, index) => ingredient === ingredientsB[index]
        )
    );
}

// Compare structured strength information.
function haveSameStrength(
    a?: IngredientStrength[],
    b?: IngredientStrength[]
) {
    if (!a?.length || !b?.length || a.length !== b.length) {
        return false;
    }

    const sortedA = [...a].sort((x, y) =>
        normalizeName(x.name).localeCompare(normalizeName(y.name))
    );

    const sortedB = [...b].sort((x, y) =>
        normalizeName(x.name).localeCompare(normalizeName(y.name))
    );

    return sortedA.every((ingredient, index) => {
        const other = sortedB[index];

        return (
            normalizeName(ingredient.name) === normalizeName(other.name) &&
            ingredient.strength === other.strength &&
            ingredient.strengthUnit === other.strengthUnit &&
            ingredient.perAmount === other.perAmount &&
            ingredient.perUnit === other.perUnit
        );
    });
}

function getDifferences(a: Medicine, b: Medicine) {
    const differences: string[] = [];

    if (a.dosageForm !== b.dosageForm) {
        differences.push(
            `Dosage form: ${b.dosageForm ?? "Not specified"}`
        );
    }

    if (a.route !== b.route) {
        differences.push(
            `Administration route: ${b.route ?? "Not specified"}`
        );
    }

    if (a.releaseType !== b.releaseType) {
        differences.push(
            `Release type: ${b.releaseType ?? "Not specified"}`
        );
    }

    if (!haveSameStrength(a.ingredientDetails, b.ingredientDetails)) {
        differences.push("Strength information differs or is unavailable");
    }

    return differences;
}

function getMatchLevel(
    original: Medicine,
    candidate: Medicine
): MatchLevel {
    if (
        !original.activeIngredients.length ||
        !candidate.activeIngredients.length
    ) {
        return "insufficient";
    }

    if (!haveSameIngredients(original, candidate)) {
        return "insufficient";
    }

    if (
        !original.ingredientDetails?.length ||
        !candidate.ingredientDetails?.length
    ) {
        return "possible";
    }

    return haveSameStrength(
        original.ingredientDetails,
        candidate.ingredientDetails
    )
        ? "strong"
        : "possible";
}

function formatPrice(price: number) {
    return new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP",
        minimumFractionDigits: 2,
    }).format(price);
}

function MatchBadge({ level }: { level: MatchLevel }) {
    const styles = {
        strong: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
        possible:
            "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
        insufficient:
            "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
    };

    const labels = {
        strong: "Strong match",
        possible: "Possible match",
        insufficient: "Insufficient information",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[level]}`}
        >
            {labels[level]}
        </span>
    );
}

export default function SubstituteFinder({
    medicine,
    medicines,
    getAvailableQuantity,
    onSelect,
    onClose,
}: SubstituteFinderProps) {
    const [searchTerm, setSearchTerm] = useState("");

    const matches = useMemo(() => {
        return medicines
            .filter((candidate) => candidate.id !== medicine.id)
            .map((candidate): SubstituteMatch => ({
                medicine: candidate,
                level: getMatchLevel(medicine, candidate),
                differences: getDifferences(medicine, candidate),
            }))
            .filter((match) => match.level !== "insufficient")
            .filter((match) => {
                if (!searchTerm.trim()) return true;

                return match.medicine.name
                    .toLowerCase()
                    .includes(searchTerm.trim().toLowerCase());
            })
            .sort((a, b) => {
                const priority = {
                    strong: 0,
                    possible: 1,
                    insufficient: 2,
                };

                return priority[a.level] - priority[b.level];
            });
    }, [medicine, medicines, searchTerm]);

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-200 p-5 dark:border-gray-700">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                        <ArrowLeftRight size={21} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Find Alternatives
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Alternatives for {medicine.name}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-white"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Original medicine */}
            <div className="border-b border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Selected medicine
                </p>

                <div className="flex items-center gap-3">
                    <Pill
                        size={20}
                        className="text-blue-500"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">
                            {medicine.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {medicine.activeIngredients.join(", ") ||
                                "Ingredients not specified"}
                        </p>
                    </div>

                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {formatPrice(medicine.sellingPrice)}
                    </span>
                </div>
            </div>

            {/* Search */}
            <div className="p-4">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search alternatives..."
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                </div>
            </div>

            {/* Results */}
            <div className="max-h-105 space-y-3 overflow-y-auto px-4 pb-4">

                {matches.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <Package
                            size={32}
                            className="mb-3 text-gray-400"
                        />

                        <p className="font-medium text-gray-700 dark:text-gray-300">
                            No alternatives found
                        </p>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            No matching medicines with available ingredient
                            information were found.
                        </p>
                    </div>
                ) : (
                    matches.map(({ medicine: candidate, level, differences }) => {
                        const availableStock = getAvailableQuantity(candidate.id);

                        return (
                            <div
                                key={candidate.id}
                                className="rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 dark:border-gray-700 dark:hover:border-blue-500/50"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-gray-900 dark:text-white">
                                            {candidate.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                            {candidate.manufacturer}
                                        </p>
                                    </div>

                                    <MatchBadge level={level} />
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Dosage form
                                        </p>

                                        <p className="mt-1 font-medium text-gray-800 dark:text-gray-200">
                                            {candidate.dosageForm ?? "Not specified"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Strength
                                        </p>

                                        <p className="mt-1 font-medium text-gray-800 dark:text-gray-200">
                                            {candidate.ingredientDetails?.length
                                                ? candidate.ingredientDetails
                                                    .map((item) => {
                                                        if (item.strength == null) {
                                                            return "Not specified";
                                                        }

                                                        return `${item.strength} ${item.strengthUnit ?? ""}${
                                                            item.perAmount != null
                                                                ? ` / ${item.perAmount} ${item.perUnit ?? ""}`
                                                                : ""
                                                        }`;
                                                    })
                                                    .join(", ")
                                                : "Not specified"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Available stock
                                        </p>

                                        <p className={`mt-1 font-medium ${
                                            availableStock > 0
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : "text-red-500"
                                        }`}>
                                            {availableStock}
                                        </p>
                                    </div>
                                </div>

                                {differences.length > 0 && (
                                    <div className="mt-3 rounded-lg bg-amber-50 p-3 dark:bg-amber-500/5">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                                            <AlertTriangle size={14} />
                                            Differences to review
                                        </div>

                                        <ul className="mt-2 space-y-1">
                                            {differences.map((difference) => (
                                                <li
                                                    key={difference}
                                                    className="text-xs text-amber-800 dark:text-amber-300"
                                                >
                                                    • {difference}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className="mt-4 flex items-center justify-between gap-3">
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {formatPrice(candidate.sellingPrice)}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={availableStock <= 0}
                                        onClick={() => onSelect(candidate)}
                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Select alternative
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Safety note */}
            <div className="flex gap-3 border-t border-gray-200 bg-blue-50 p-4 dark:border-gray-700 dark:bg-blue-500/5">
                <Info
                    size={18}
                    className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
                />

                <p className="text-xs leading-relaxed text-blue-800 dark:text-blue-300">
                    Matching active ingredients does not automatically mean
                    medicines are interchangeable. Always review strength,
                    dosage form, route, and release type before selecting an
                    alternative.
                </p>
            </div>
        </div>
    );
}