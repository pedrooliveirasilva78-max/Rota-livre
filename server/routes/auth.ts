import { Router, Request, Response } from "express";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { requireAuth, JWT_SECRET } from "../middleware";

export const authRouter = Router();

interface UserAccount {
  username: string;
  role: "ADMIN" | "OPERATOR" | "AUDITOR";
  nomeCompleto: string;
  placa?: string;
  reputation: "Bronze" | "Prata" | "Ouro";
}

export const USER_ACCOUNTS: Record<string, UserAccount & { passwordHash: string }> = {
  admin: {
    username: "admin",
    passwordHash: "admin123",
    role: "ADMIN",
    nomeCompleto: "Administrador do Rota Livre",
    reputation: "Ouro"
  },
  motorista: {
    username: "motorista",
    passwordHash: "rota123",
    role: "OPERATOR",
    nomeCompleto: "Pedro Oliveira (Motorista)",
    placa: "RL-1234",
    reputation: "Prata"
  },
  auditor: {
    username: "auditor",
    passwordHash: "fiscal123",
    role: "AUDITOR",
    nomeCompleto: "Ana Costa (Fiscal)",
    reputation: "Ouro"
  }
};

authRouter.post("/login", (req: Request, res: Response) => {
  const loginSchema = z.object({
    username: z.string().min(3).max(30),
    password: z.string().min(5).max(30),
  });

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Credenciais ou dados de entrada malformatados.",
      errors: parsed.error.issues.map(iss => iss.message)
    });
  }

  const { username, password } = parsed.data;
  const user = USER_ACCOUNTS[username.toLowerCase().trim()];

  if (!user || user.passwordHash !== password) {
    return res.status(401).json({
      success: false,
      message: "Usuário ou senha inválidos. Tente admin/admin123, motorista/rota123 ou auditor/fiscal123."
    });
  }

  const token = jwt.sign(
    {
      username: user.username,
      role: user.role,
      nomeCompleto: user.nomeCompleto,
      placa: user.placa,
      reputation: user.reputation
    },
    JWT_SECRET,
    { expiresIn: "6h" }
  );

  return res.json({
    success: true,
    token,
    user: {
      username: user.username,
      role: user.role,
      nomeCompleto: user.nomeCompleto,
      placa: user.placa,
      reputation: user.reputation
    }
  });
});

authRouter.get("/me", requireAuth(), (req: Request & { user?: any }, res: Response) => {
  return res.json({
    success: true,
    user: req.user
  });
});
