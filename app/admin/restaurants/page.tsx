import { getPaginatedCafes, getDistinctCafeCities } from "@/features/admin/queries";
import { RestaurantTable } from "@/features/admin/components/restaurant-table";
import { CreateRestaurantDialog } from "@/features/admin/components/create-restaurant-dialog";

export const dynamic = "force-dynamic";

export default async function AdminRestaurantsPage() {
  const [cafesResult, cities] = await Promise.all([
    getPaginatedCafes({ page: 1, pageSize: 100 }),
    getDistinctCafeCities(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Cafe Directory
          </h1>
          <p className="text-xs text-muted">
            Manage onboarding, health diagnostics, trial extensions, and support sessions across all cafes.
          </p>
        </div>

        <CreateRestaurantDialog />
      </div>

      <RestaurantTable
        initialRestaurants={cafesResult.items}
        cities={cities}
        totalCount={cafesResult.totalCount}
      />
    </div>
  );
}
