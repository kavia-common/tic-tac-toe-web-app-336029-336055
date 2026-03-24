import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

/**
 * Click a square by its accessible name ("Square N: empty"/"Square N: X"/"Square N: O").
 * Using aria-labels keeps the tests robust even if the visual layout changes.
 */
async function clickEmptySquare(user, n) {
  await user.click(screen.getByLabelText(`Square ${n}: empty`));
}

describe("Tic-tac-toe gameplay", () => {
  test("renders initial status and empty board", () => {
    render(<App />);
    expect(screen.getByRole("status")).toHaveTextContent("Next player: X");

    // 9 empty squares
    for (let i = 1; i <= 9; i += 1) {
      expect(screen.getByLabelText(`Square ${i}: empty`)).toBeInTheDocument();
    }

    expect(screen.getByRole("button", { name: /restart game/i })).toBeInTheDocument();
  });

  test("alternates turns between X and O and disables played squares", async () => {
    const user = userEvent.setup();
    render(<App />);

    await clickEmptySquare(user, 1);
    expect(screen.getByRole("status")).toHaveTextContent("Next player: O");
    expect(screen.getByLabelText("Square 1: X")).toBeDisabled();

    await clickEmptySquare(user, 2);
    expect(screen.getByRole("status")).toHaveTextContent("Next player: X");
    expect(screen.getByLabelText("Square 2: O")).toBeDisabled();
  });

  test("detects a win and disables remaining moves", async () => {
    const user = userEvent.setup();
    render(<App />);

    // X wins top row: 1,2,3
    await clickEmptySquare(user, 1); // X
    await clickEmptySquare(user, 4); // O
    await clickEmptySquare(user, 2); // X
    await clickEmptySquare(user, 5); // O
    await clickEmptySquare(user, 3); // X -> win

    expect(screen.getByRole("status")).toHaveTextContent("Winner: X");

    // After win, empty squares should be disabled (board locked)
    expect(screen.getByLabelText("Square 6: empty")).toBeDisabled();
    expect(screen.getByLabelText("Square 9: empty")).toBeDisabled();
  });

  test("detects a draw", async () => {
    const user = userEvent.setup();
    render(<App />);

    // A known draw sequence (no 3-in-a-row):
    // X:1 O:2 X:3 O:5 X:4 O:6 X:8 O:7 X:9
    await clickEmptySquare(user, 1); // X
    await clickEmptySquare(user, 2); // O
    await clickEmptySquare(user, 3); // X
    await clickEmptySquare(user, 5); // O
    await clickEmptySquare(user, 4); // X
    await clickEmptySquare(user, 6); // O
    await clickEmptySquare(user, 8); // X
    await clickEmptySquare(user, 7); // O
    await clickEmptySquare(user, 9); // X

    expect(screen.getByRole("status")).toHaveTextContent("Draw!");
  });

  test("restart clears board and resets turn to X", async () => {
    const user = userEvent.setup();
    render(<App />);

    await clickEmptySquare(user, 1);
    expect(screen.getByLabelText("Square 1: X")).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Next player: O");

    await user.click(screen.getByRole("button", { name: /restart game/i }));

    expect(screen.getByRole("status")).toHaveTextContent("Next player: X");
    for (let i = 1; i <= 9; i += 1) {
      // After restart each square should be empty again
      expect(screen.getByLabelText(`Square ${i}: empty`)).toBeInTheDocument();
      expect(screen.getByLabelText(`Square ${i}: empty`)).not.toBeDisabled();
    }
  });
});
