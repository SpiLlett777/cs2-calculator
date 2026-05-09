export type BinaryOperation = (a: number, b: number) => number;
export type UnaryOperation = (a: number) => number;
export type Operation = "add" | "subtract" | "multiply" | "divide" | "power";
export type Mode = "normal" | "armed" | "exploded" | "defused";
export type State = {
    currentInput: string;
    previousInput: string;
    operation: Operation | null;
    result: number;
    mode: Mode;
    timer: number;
};
//# sourceMappingURL=models.d.ts.map