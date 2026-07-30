import { useState, useMemo } from "react";
import type { Ride } from "../../types/ride";

interface BikesTableProps {
  rides: Ride[];
}

type SortField = "rideableName" | "rides" | "rideDates";
type SortDirection = "none" | "asc" | "desc";

interface BikeStats {
  rideableName: string;
  rides: number;
  rideDates: Date[];
}

export default function BikesTable({ rides }: BikesTableProps) {
  const [sortField, setSortField] = useState<SortField>("rides");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const bikeStats = useMemo((): BikeStats[] => {
    const byName = new Map<string, { count: number; times: number[] }>();

    rides.forEach((ride) => {
      if (!ride.rideableName) return;
      const existing = byName.get(ride.rideableName) || {
        count: 0,
        times: [],
      };
      existing.count += 1;
      if (ride.startTimeMs !== null) {
        existing.times.push(ride.startTimeMs);
      }
      byName.set(ride.rideableName, existing);
    });

    return Array.from(byName.entries())
      .filter(([, bike]) => bike.count > 1)
      .map(([rideableName, bike]) => {
        const sortedTimes = [...bike.times].sort((a, b) => a - b);
        return {
          rideableName,
          rides: bike.count,
          rideDates: sortedTimes.map((ms) => new Date(ms)),
        };
      });
  }, [rides]);

  const sortedBikes = useMemo(() => {
    if (sortDirection === "none") return bikeStats;

    return [...bikeStats].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "rideableName":
          comparison = a.rideableName.localeCompare(b.rideableName, undefined, {
            numeric: true,
          });
          break;
        case "rides":
          comparison = a.rides - b.rides;
          break;
        case "rideDates":
          comparison =
            (a.rideDates[0]?.getTime() ?? 0) - (b.rideDates[0]?.getTime() ?? 0);
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [bikeStats, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "desc") {
        setSortDirection("asc");
      } else if (sortDirection === "asc") {
        setSortDirection("none");
      } else {
        setSortDirection("desc");
      }
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field || sortDirection === "none") {
      return (
        <svg
          className="w-4 h-4 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0-12l-4 4m4-4l4 4"
          />
        </svg>
      );
    }
    if (sortDirection === "asc") {
      return (
        <svg
          className="w-4 h-4 text-blue-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 15l7-7 7 7"
          />
        </svg>
      );
    }
    return (
      <svg
        className="w-4 h-4 text-blue-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    );
  };

  const formatRideDates = (dates: Date[]) =>
    dates.map((d) => d.toLocaleString()).join(", ");

  if (bikeStats.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">
        Repeat Bikes
      </h3>
      <p className="text-gray-600 mb-4 text-sm">
        Click column headers to sort. Bikes you&apos;ve ridden more than once.
      </p>
      <div className="overflow-x-auto overflow-y-auto max-h-[520px] border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort("rideableName")}
              >
                <div className="flex items-center gap-2">
                  Bike
                  {getSortIcon("rideableName")}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort("rides")}
              >
                <div className="flex items-center gap-2">
                  Rides
                  {getSortIcon("rides")}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort("rideDates")}
              >
                <div className="flex items-center gap-2">
                  Ride Dates
                  {getSortIcon("rideDates")}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedBikes.map((bike) => (
              <tr key={bike.rideableName} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {bike.rideableName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                  {bike.rides}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatRideDates(bike.rideDates)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
