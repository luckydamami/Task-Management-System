import jwt from "jsonwebtoken";

export const getCookieOptions = () => {
  return {
    httpOnly: true,

    secure: process.env.NODE_ENV === "production",

    sameSite: process.env.NODE_ENV === "production" && process.env.COOKIE_CROSS_SITE === "true"
      ? "none"
      : "lax",

    path: "/",
  };
};

const generateToken = (res, userId) => {
  const token = jwt.sign(
    {
      userId: userId.toString(),
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );

  const cookieDays = Number(process.env.COOKIE_EXPIRES_IN || 7);

  res.cookie("token", token, {
    ...getCookieOptions(),

    maxAge: cookieDays * 24 * 60 * 60 * 1000,
  });

  return token;
};

export default generateToken;
