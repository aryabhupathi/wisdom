import React, { useState, useEffect, useMemo } from "react";
export const formatNumber = (num) => {
  if (num === undefined || num === null || isNaN(num)) return "0";
  return new Intl.NumberFormat("en-US").format(num);
};
function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [milestoneUnlocked, setMilestoneUnlocked] = useState(false);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const urls = [
          "/api/branch1.json",
          "/api/branch2.json",
          "/api/branch3.json",
        ];
        const responses = await Promise.all(urls.map((url) => fetch(url)));
        for (const response of responses) {
          if (!response.ok) {
            throw new Error(
              `Failed to fetch from ${response.url || "API branch"}`,
            );
          }
        }
        const jsonData = await Promise.all(responses.map((res) => res.json()));
        const productMap = {};
        jsonData.forEach((branchProducts) => {
          if (Array.isArray(branchProducts)) {
            branchProducts.forEach((item) => {
              if (item && item.name) {
                productMap[item.name] =
                  (productMap[item.name] || 0) + (item.revenue || 0);
              }
            });
          }
        });
        const mergedAndSorted = Object.entries(productMap)
          .map(([name, revenue]) => ({ name, revenue }))
          .sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
          );
        setData(mergedAndSorted);
        setLoading(false);
        const total = mergedAndSorted.reduce(
          (sum, item) => sum + item.revenue,
          0,
        );
        if (total > 500) {
          setMilestoneUnlocked(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  const filteredData = useMemo(() => {
    return data.filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [data, searchTerm]);
  const totalRevenue = useMemo(() => {
    return filteredData.reduce((sum, item) => sum + item.revenue, 0);
  }, [filteredData]);
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  }, [filteredData, itemsPerPage]);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-xl font-semibold text-pink-600 animate-pulse">
          Loading...
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-xl font-semibold text-rose-600 px-4 py-3 bg-red-50 border border-red-200 rounded-lg shadow-sm">
          Unable to load branch data.
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100 to-teal-50/20 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl shadow-teal-900/5 border border-slate-100 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-radial-gradient from-teal-500/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-radial-gradient from-orange-400/10 to-transparent rounded-full blur-2xl pointer-events-none"></div>
          <div className="bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#F97316] px-6 py-8 text-white relative">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                  <span>📊</span> Revenue Aggregator
                </h1>
                <p className="mt-2 text-teal-100 text-sm sm:text-base font-medium">
                  All branches. One unified revenue view.
                </p>
              </div>
              {milestoneUnlocked && (
                <div className="hidden sm:flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold border border-white/30 animate-bounce">
                  ✨ High Sales Active!
                </div>
              )}
            </div>
          </div>
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="search"
                  className="text-sm font-semibold text-slate-700 whitespace-nowrap"
                >
                  Search Products:
                </label>
                <input
                  id="search"
                  type="text"
                  placeholder="Search by product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-80 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all shadow-sm"
                />
              </div>
              <div className="flex items-center gap-2 self-start md:self-auto">
                <label
                  htmlFor="pageSize"
                  className="text-sm font-semibold text-slate-600 whitespace-nowrap"
                >
                  Rows per page:
                </label>
                <select
                  id="pageSize"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>
            <div className="relative overflow-x-auto rounded-2xl border border-slate-100 max-h-[500px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider font-bold sticky top-0 z-10 shadow-[0_1px_0_0_rgba(226,232,240,1)]">
                    <th scope="col" className="px-6 py-4 bg-slate-50">
                      Product Name
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-4 bg-slate-50 text-right"
                    >
                      Total Revenue
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {paginatedData.length > 0 ? (
                    paginatedData.map((product) => (
                      <tr
                        key={product.name}
                        className="hover:bg-teal-50/20 transition-all duration-150 odd:bg-white even:bg-slate-50/50"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {product.name}
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-bold text-teal-700">
                          {formatNumber(product.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="2"
                        className="px-6 py-12 text-center text-slate-400 italic"
                      >
                        📦 No matching products found. Try another search term.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-gradient-to-r from-[#0F766E] to-[#F97316] font-bold text-white text-sm shadow-md">
                    <td className="px-6 py-4 rounded-bl-xl">Total Revenue</td>
                    <td className="px-6 py-4 text-right font-mono text-base rounded-br-xl">
                      ₹ {formatNumber(totalRevenue)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            {filteredData.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-100">
                <div className="text-sm text-slate-600">
                  Showing{" "}
                  <span className="font-semibold text-slate-800">
                    {Math.min(
                      filteredData.length,
                      (currentPage - 1) * itemsPerPage + 1,
                    )}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-slate-800">
                    {Math.min(filteredData.length, currentPage * itemsPerPage)}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {filteredData.length}
                  </span>{" "}
                  entries
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={currentPage === 1}
                    className="px-3.5 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 rounded-xl hover:bg-teal-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Prev
                  </button>
                  <div className="text-xs font-bold text-slate-700">
                    Page <span className="text-teal-600">{currentPage}</span> of{" "}
                    {totalPages}
                  </div>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 rounded-xl hover:bg-teal-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default App;
