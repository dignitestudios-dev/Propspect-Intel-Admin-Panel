import { useState } from "react";
import { RefreshCw } from "lucide-react";
import Section, { PageHeader } from "../../ui/Section";
import Button from "../../ui/Button";
import Segmented from "../../ui/Segmented";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { useQuery } from "@tanstack/react-query";
import { getAnalytics, getFilterDetail, getGraphDetail } from "../../lib/query/queryFn";
import StatsSkeleton from "../../components/global/StatsSkeleton";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend
);

const donutColors = [
  "#0EA5E9",
  "#6366F1",
  "#F59E0B",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
];

const barOptions = {
  responsive: true,
  // Bars grow up from zero, one after another.
  animation: { duration: 1100, easing: "easeOutCubic" },
  animations: {
    y: { from: (ctx) => ctx.chart.scales.y.getPixelForValue(0), delay: (ctx) => ctx.dataIndex * 90 },
  },
  plugins: {
    legend: { display: false },
  },
  scales: {
    x: {
      grid: { display: false }, // remove x-axis grid
      ticks: { color: "#475569" },
    },
    y: {
      grid: { display: false }, // remove y-axis grid
      beginAtZero: true,

      ticks: { color: "#475569" },
    },
  },
};

const donutData = {
  labels: ["Location", "Position", "Rating", "School", "Grad Year"],
  datasets: [
    {
      data: [20, 20, 20, 20, 20],
      backgroundColor: ["#21A366", "#d5dceb", "#d5dceb", "#d5dceb", "#d5dceb"],
      borderWidth: 1,
    },
  ],
};

const donutOptions = {
  responsive: true,
  // The ring draws itself round clockwise from the top, slice by slice, at full size.
  animation: { animateRotate: true, animateScale: false, duration: 1800, easing: "easeInOutCubic" },
  rotation: 0,
  plugins: {
    legend: {
      display: false,
    },
  },
};

const GRADE_TONES = {
  A: "bg-ink text-white",
  B: "bg-emerald-500 text-white",
  C: "bg-ink-400 text-white",
  D: "bg-amber-400 text-ink",
  F: "bg-red-500 text-white",
};

const CharacterCard = ({ title, score, data }) => {
  const cleanData = (arr) => {
    return arr
      ?.filter((item) => item._id && item._id.trim() !== "")
      ?.map((item) => ({
        label: item._id.trim(),
        value: item.count,
      }));
  };
  const grades = cleanData(data);

  return (
    <div className="card p-5">
      <h3 className="text-[13px] text-ink-500">{title}</h3>
      {grades?.length === 0 ? (
        <p className="pt-8 text-center text-sm text-ink-400">No data found</p>
      ) : (
        <>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-ink">{score}</p>
          <p className="mb-4 text-xs text-ink-500">Average range</p>

          <div className="space-y-2.5">
            {grades?.map((grade, i) => (
              <div key={i} className="flex items-center justify-between">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-md text-sm font-semibold ${GRADE_TONES[grade.label] || "bg-ink-100 text-ink"}`}
                >
                  {grade.label}
                </span>
                <span className="rounded-md border border-ink-900/10 bg-white/60 px-2.5 py-1 text-sm tabular-nums text-ink-700">
                  {grade.value}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const FilterListCard = ({ title, total, caption, items }) => (
  <div className="card p-5">
    <h3 className="text-[13px] text-ink-500">{title}</h3>
    <p className="mt-2 text-3xl font-semibold tabular-nums text-ink">{total || 0}</p>
    <p className="mb-4 text-xs text-ink-500">{caption}</p>
    {!items?.length ? (
      <p className="py-3 text-center text-sm text-ink-400">No data found</p>
    ) : (
      <div className="space-y-2.5">
        {items.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-medium text-ink">{entry?._id || "N/A"}</p>
            <span className="rounded-md border border-ink-900/10 bg-white/60 px-2.5 py-1 text-sm tabular-nums text-ink-700">
              {entry?.count || 0}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

const ChartSkeleton = () => (
  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" role="status" aria-label="Loading charts">
    <div className="card animate-pulse space-y-4 p-5">
      <div className="h-4 w-48 rounded bg-ink-100" />
      <div className="h-3 w-64 rounded bg-ink-100" />
      <div className="mt-6 space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-6 w-full rounded bg-ink-100" />
        ))}
      </div>
    </div>
    <div className="card animate-pulse space-y-4 p-5">
      <div className="h-4 w-48 rounded bg-ink-100" />
      <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
        <div className="h-[200px] w-[200px] rounded-full bg-ink-100" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-ink-100" />
              <div className="h-3 w-24 rounded bg-ink-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default function FiltersAnalytics() {
  const ranges = ["7d", "1m", "3m", "6m", "1y"];
  const [activeTab, setActiveTab] = useState("Overview");
  const [range, setRange] = useState("")
  const { data, isLoading, refetch, isFetching: analyticsFetching } = useQuery({
    queryKey: ["analytics", range],
    queryFn: () => getAnalytics({ range }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const { data: filterDetailsData, isLoading: filterDetailsLoading, isFetching: analyticsfilterdetails, refetch: refetchFilterDetails } = useQuery({
    queryKey: ["filterdetails"],
    queryFn: getFilterDetail,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const { data: overViewDetail, isLoading: overViewDetailLoading, isFetching: analyticsOverview, refetch: refetchOverview } = useQuery({
    queryKey: ["overViewDetail"],
    queryFn: getGraphDetail,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const graphData = overViewDetail?.data || [];

  const labels = graphData.map((item) =>
    item.filter
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
  );
  const counts = graphData.map((item) => item.count);
  const percentages = graphData.map((item) => item.percentage);
  const dynamicBarData = {
    labels,
    datasets: [
      {
        label: "Usage Count",
        data: counts,
        backgroundColor: "#BAE6FD",
        hoverBackgroundColor: "#0EA5E9",
        borderRadius: 6,
      },
    ],
  };
  const dynamicDonutData = {
    labels,
    datasets: [
      {
        data: percentages,
        backgroundColor: donutColors,
        borderWidth: 1,
      },
    ],
  };

  const isRefreshing = analyticsFetching || analyticsfilterdetails || analyticsOverview;
  const handleRefresh = () => {
    if (isRefreshing) return;
    refetch();
    refetchFilterDetails();
    refetchOverview();
  };

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Search filter analytics"
        description="Monitor and analyze how users filter athletes."
        actions={
          <>
            <Segmented
              label="Date range"
              value={range}
              onChange={setRange}
              options={ranges.map((r) => ({ value: r, label: r }))}
            />
            <Button variant="secondary" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {isLoading ? (
          <StatsSkeleton count={4} />
        ) : (
          [
            {
              label: "Total searches",
              value: data?.data?.totalSearches || "N/A",
              days: `from last ${range} `,
            },
            {
              label: "Users using filters",
              value: data?.data?.usersUsingFilters || "N/A",
              days: `from last ${range} `,
            },
            {
              label: "Avg filters per search",
              value: data?.data?.avgFiltersPerSearch?.toFixed(2) || "N/A",
              days: "Filter complexity",
            },
            {
              label: "Most popular filter",
              value: data?.data?.mostPopularFilter
                ? data.data.mostPopularFilter
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase())
                : "N/A",
              days: data?.data?.mostPopularPercentage ? `${data.data.mostPopularPercentage}% usage` : "N/A",
            },
          ].map((item, i) => (
            <div key={i} className="card p-4">
              <p className="text-[13px] text-ink-500">{item.label}</p>
              <p className="mt-2 truncate text-2xl font-semibold tabular-nums text-ink">{item.value}</p>
              <p className="mt-1 text-xs text-ink-500">{item.days}</p>
            </div>
          ))
        )}
      </div>

      <Segmented
        label="Analytics view"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: "Overview", label: "Overview" },
          { value: "Filter Details", label: "Filter details" },
        ]}
      />

      {activeTab === "Overview" ? (
        overViewDetailLoading ? (
          <ChartSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <Section title="Filter usage distribution" description="Popularity of each filter type">
              <Bar key={JSON.stringify(dynamicBarData?.datasets?.[0]?.data)} data={dynamicBarData} options={barOptions} />
            </Section>

            <Section title="Filter type breakdown">
              <div className="flex flex-wrap items-center justify-center gap-6">
                <div className="h-[260px] w-[260px] max-w-full">
                  <Doughnut key={JSON.stringify(dynamicDonutData?.datasets?.[0]?.data)} data={dynamicDonutData} options={donutOptions} />
                </div>

                <div className="flex flex-col gap-2.5">
                  {graphData?.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: donutColors[i] }}></span>
                      <p className="text-sm text-ink-700">
                        {item.filter
                          .replace(/([A-Z])/g, " $1")
                          .replace(/^./, (str) => str.toUpperCase())
                          .trim()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Section>
          </div>
        )
      ) : filterDetailsLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading filter details">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse space-y-4 p-5">
              <div className="h-3 w-40 rounded bg-ink-100" />
              <div className="h-7 w-20 rounded bg-ink-100" />
              {[...Array(3)].map((_, j) => (
                <div key={j} className="flex items-center justify-between">
                  <div className="h-4 w-24 rounded bg-ink-100" />
                  <div className="h-4 w-10 rounded bg-ink-100" />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <FilterListCard
            title="Location filter"
            total={filterDetailsData?.data?.location?.total}
            caption="Popular locations"
            items={filterDetailsData?.data?.location?.data}
          />
          <CharacterCard
            title="Personal character"
            score={filterDetailsData?.data?.personalCharacter?.total || 0}
            data={filterDetailsData?.data?.personalCharacter?.data}
          />
          <CharacterCard
            title="Football character"
            score={filterDetailsData?.data?.footballCharacter?.total || 0}
            data={filterDetailsData?.data?.footballCharacter?.data}
          />
          <FilterListCard
            title="Schools filter"
            total={filterDetailsData?.data?.school?.total}
            caption="Popular schools"
            items={filterDetailsData?.data?.school?.data}
          />
          <FilterListCard
            title="Graduation year"
            total={filterDetailsData?.data?.gradYear?.total}
            caption="Popular years"
            items={filterDetailsData?.data?.gradYear?.data}
          />
          <FilterListCard
            title="Position filter"
            total={filterDetailsData?.data?.position?.total}
            caption="Popular positions"
            items={filterDetailsData?.data?.position?.data}
          />
        </div>
      )}
    </div>
  );
}
