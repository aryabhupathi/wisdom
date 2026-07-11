import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import App from "./App";
import React from "react";
const mockBranch1 = [
  { name: "Apple", revenue: 100 },
  { name: "Orange", revenue: 200 },
];
const mockBranch2 = [
  { name: "Apple", revenue: 300 },
  { name: "Banana", revenue: 400 },
];
const mockBranch3 = [
  { name: "Orange", revenue: 100 },
  { name: "Pear", revenue: 50 },
];
beforeEach(() => {
  jest.clearAllMocks();
});
test("shows loading state initially", () => {
  jest.spyOn(global, "fetch").mockImplementation(() => new Promise(() => {}));
  render(<App />);
  expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
});
test("fetches, aggregates, sorts, and displays branch data successfully", async () => {
  jest.spyOn(global, "fetch").mockImplementation((url) => {
    let data;
    if (url.includes("branch1.json")) data = mockBranch1;
    else if (url.includes("branch2.json")) data = mockBranch2;
    else if (url.includes("branch3.json")) data = mockBranch3;
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data),
    });
  });
  render(<App />);
  expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument();
  });
  const rows = screen.getAllByRole("row");
  expect(rows[1]).toHaveTextContent(/Apple/i);
  expect(rows[1]).toHaveTextContent("400");
  expect(rows[2]).toHaveTextContent(/Banana/i);
  expect(rows[2]).toHaveTextContent("400");
  expect(rows[3]).toHaveTextContent(/Orange/i);
  expect(rows[3]).toHaveTextContent("300");
  expect(rows[4]).toHaveTextContent(/Pear/i);
  expect(rows[4]).toHaveTextContent("50");
  const footerRow = rows[rows.length - 1];
  expect(footerRow).toHaveTextContent(/Total Revenue/i);
  expect(footerRow).toHaveTextContent("1,150");
});
test("filters products based on search input and updates total revenue", async () => {
  jest.spyOn(global, "fetch").mockImplementation((url) => {
    let data;
    if (url.includes("branch1.json")) data = mockBranch1;
    else if (url.includes("branch2.json")) data = mockBranch2;
    else if (url.includes("branch3.json")) data = mockBranch3;
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data),
    });
  });
  render(<App />);
  await waitFor(() => {
    expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument();
  });
  const searchInput = screen.getByLabelText(/Search Products:/i);
  fireEvent.change(searchInput, { target: { value: "ap" } });
  expect(screen.getByText("Apple")).toBeInTheDocument();
  expect(screen.queryByText("Pear")).not.toBeInTheDocument();
  expect(screen.queryByText("Banana")).not.toBeInTheDocument();
  expect(screen.queryByText("Orange")).not.toBeInTheDocument();
  const footer = screen.getAllByRole("row").pop();
  expect(footer).toHaveTextContent("400");
});
test("displays error state when fetching fails", async () => {
  jest.spyOn(global, "fetch").mockImplementation(() =>
    Promise.resolve({
      ok: false,
      status: 500,
    }),
  );
  render(<App />);
  await waitFor(() => {
    expect(
      screen.getByText(/Unable to load branch data./i),
    ).toBeInTheDocument();
  });
});
