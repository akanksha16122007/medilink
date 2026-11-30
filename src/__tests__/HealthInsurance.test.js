
import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import HealthInsurance from "../Pagess/HealthInsurance";

const STORAGE_KEY = "medilinkHealthPolicy";

const validPolicy = {
  provider: "Star Health",
  planName: "Family Health Plan",
  coverageAmount: "500000",
  policyHolderName: "Jahnvi Sharma",
  startDate: "2026-01-01",
  expiryDate: "2027-01-01",
  customerCare: "9876543210",
  policyNumber: "STAR1234567",
  tpaName: "Medi Assist",
  claimedAmount: "50000",
  availableAmount: "450000",
  policyType: "Family Floater",
  claimHelpline: "18001234567",
};

const fillPolicyForm = (policy = validPolicy) => {
  fireEvent.change(screen.getByLabelText("Insurance provider"), {
    target: { value: policy.provider },
  });

  fireEvent.change(screen.getByLabelText("Plan name"), {
    target: { value: policy.planName },
  });

  fireEvent.change(screen.getByLabelText("Policy holder"), {
    target: { value: policy.policyHolderName },
  });

  fireEvent.change(screen.getByLabelText("Coverage amount (₹)"), {
    target: { value: policy.coverageAmount },
  });

  fireEvent.change(screen.getByLabelText("Start date"), {
    target: { value: policy.startDate },
  });

  fireEvent.change(screen.getByLabelText("Expiry date"), {
    target: { value: policy.expiryDate },
  });

  fireEvent.change(screen.getByLabelText("Customer-care number (optional)"), {
    target: { value: policy.customerCare },
  });

  fireEvent.change(screen.getByLabelText("Policy number"), {
    target: { value: policy.policyNumber },
  });

  fireEvent.change(document.getElementById("policy-tpa"), {
    target: { value: policy.tpaName },
  });

  fireEvent.change(screen.getByLabelText(/Claimed amount/), {
    target: { value: policy.claimedAmount },
  });

  fireEvent.change(screen.getByLabelText(/Available amount/), {
    target: { value: policy.availableAmount },
  });

  fireEvent.change(screen.getByLabelText(/Policy type/), {
    target: { value: policy.policyType },
  });

  fireEvent.change(
    screen.getByLabelText(/24\/7 claim helpline number/),
    {
      target: { value: policy.claimHelpline },
    }
  );
};

beforeEach(() => {
  localStorage.clear();
  window.confirm = jest.fn(() => true);
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

afterEach(() => {
  jest.clearAllMocks();
});

describe("HealthInsurance Component", () => {
  test("renders the Health Insurance heading", () => {
    render(<HealthInsurance />);

    expect(
      screen.getByRole("heading", { name: /Health Insurance/i })
    ).toBeInTheDocument();
  });

  test("shows the empty state when no policies exist", () => {
    render(<HealthInsurance />);

    expect(
      screen.getByText("No policy summaries yet")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "+ Add Policy" })
    ).toBeInTheDocument();
  });

  test("opens the Add Policy form", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    expect(
      screen.getByRole("heading", { name: "Add policy information" })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Insurance provider")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Policy number")
    ).toBeInTheDocument();
  });

  test("adds a policy and saves it to localStorage", async () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    fillPolicyForm();

    fireEvent.click(
      screen.getByRole("button", { name: "Save Policy" })
    );

    expect(screen.getByText("Star Health")).toBeInTheDocument();

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      expect(saved).toHaveLength(1);
      expect(saved[0]).toEqual(
        expect.objectContaining({
          provider: "Star Health",
          planName: "Family Health Plan",
          policyHolderName: "Jahnvi Sharma",
          policyNumber: "STAR1234567",
        })
      );
    });
  });

  test("shows an error when required fields are empty", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Save Policy" })
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please complete all required policy fields."
    );
  });

  test("rejects a zero coverage amount", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    fillPolicyForm({
      ...validPolicy,
      coverageAmount: "0",
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Policy" })
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Coverage amount should be greater than zero."
    );
  });

  test("rejects an expiry date before the start date", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    fillPolicyForm({
      ...validPolicy,
      startDate: "2027-01-01",
      expiryDate: "2026-01-01",
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Policy" })
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Expiry date cannot be before the start date."
    );
  });

  test("rejects a policy number that is too short", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    fillPolicyForm({
      ...validPolicy,
      policyNumber: "ABC123",
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Policy" })
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Policy number must contain 7 to 17 letters or numbers."
    );
  });

  test("toggles policy number visibility", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    const policyNumberInput = screen.getByLabelText("Policy number");

    expect(policyNumberInput).toHaveAttribute("type", "password");

    fireEvent.click(
      screen.getByRole("button", { name: "Show policy number" })
    );

    expect(policyNumberInput).toHaveAttribute("type", "text");

    fireEvent.click(
      screen.getByRole("button", { name: "Hide policy number" })
    );

    expect(policyNumberInput).toHaveAttribute("type", "password");
  });

  test("cancels adding a policy", () => {
    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Policy" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel" })
    );

    expect(
      screen.queryByRole("heading", { name: "Add policy information" })
    ).not.toBeInTheDocument();

    expect(
      screen.getByText("No policy summaries yet")
    ).toBeInTheDocument();
  });

  test("loads a previously saved policy", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-1",
        },
      ])
    );

    render(<HealthInsurance />);

    expect(screen.getByText("Star Health")).toBeInTheDocument();
    expect(screen.getByText("Family Health Plan")).toBeInTheDocument();
    expect(screen.getByText("Jahnvi Sharma")).toBeInTheDocument();
  });

  test("opens the edit form with existing policy information", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-1",
        },
      ])
    );

    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Edit Star Health policy",
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Update policy information",
      })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Insurance provider")).toHaveValue(
      "Star Health"
    );

    expect(screen.getByLabelText("Policy holder")).toHaveValue(
      "Jahnvi Sharma"
    );
  });

  test("updates an existing policy", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-1",
        },
      ])
    );

    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Edit Star Health policy",
      })
    );

    fireEvent.change(
      screen.getByLabelText("Insurance provider"),
      { target: { value: "Updated Health Insurance" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Update Changes" })
    );

    expect(
      screen.getByText("Updated Health Insurance")
    ).toBeInTheDocument();

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      expect(saved[0].provider).toBe("Updated Health Insurance");
    });
  });

  test("shows claim details when the claim details button is clicked", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-1",
        },
      ])
    );

    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Show claim details for Star Health policy",
      })
    );

    expect(
      screen.getByRole("heading", { name: "Claim details" })
    ).toBeInTheDocument();

    expect(screen.getByText("Medi Assist")).toBeInTheDocument();
    expect(screen.getByText("Family Floater")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Back to Star Health policy summary",
      })
    );

    expect(screen.getByText("Star Health")).toBeInTheDocument();
  });

  test("deletes a policy after confirmation", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-1",
        },
      ])
    );

    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Delete Star Health policy",
      })
    );

    expect(window.confirm).toHaveBeenCalledWith(
      "Delete the policy from Star Health?"
    );

    expect(
      screen.queryByText("Star Health")
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEY))
      ).toHaveLength(0);
    });
  });

  test("does not delete a policy when confirmation is cancelled", () => {
    window.confirm.mockReturnValueOnce(false);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-1",
        },
      ])
    );

    render(<HealthInsurance />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Delete Star Health policy",
      })
    );

    expect(screen.getByText("Star Health")).toBeInTheDocument();
  });

  test("migrates an old single-policy localStorage object", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(validPolicy)
    );

    render(<HealthInsurance />);

    expect(screen.getByText("Star Health")).toBeInTheDocument();
  });

  test("shows an expired status for an expired policy", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          ...validPolicy,
          id: "policy-old",
          expiryDate: "2020-01-01",
        },
      ])
    );

    render(<HealthInsurance />);

    const expiredBadge = document.querySelector(
      ".policy-status-badge.is-expired"
    );

    expect(expiredBadge).toBeInTheDocument();
    expect(expiredBadge).toHaveTextContent(/Expired/i);
  });
});
