import "./Home.css";
import { loginUser, registerUser } from "../firebase";
import { PropsWithChildren, useState } from "react";

type LoginBaseProps = {
    content: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: (p: { email: string; password: string }) => Promise<any>;
    title: string;
};
type AuthMode = "register" | "login";
const LoginBase = (p: PropsWithChildren<LoginBaseProps>) => {
    const [data, setData] = useState({ email: "", password: "" });
    return (
        <div id="container" style={{ gap: "12px" }}>
            {p.title ? <h1>{p.title}</h1> : null}
            <input
                value={data.email}
                type="email"
                placeholder="email"
                onChange={(e) =>
                    setData((d) => ({
                        ...d,
                        email: (e.target.value || "") + "",
                    }))
                }
            />
            <input
                value={data.password}
                type="password"
                placeholder="password"
                onChange={(e) =>
                    setData((d) => ({
                        ...d,
                        password: (e.target.value || "") + "",
                    }))
                }
            />
            <button onClick={() => p.onClick(data)}>{p.content}</button>
            {p.children}
        </div>
    );
};

const Login = (p: PropsWithChildren) => (
    <LoginBase onClick={loginUser} content="Login" {...p} title="Sign In" />
);
const Register = (p: PropsWithChildren) => (
    <LoginBase
        onClick={registerUser}
        content="Register"
        {...p}
        title="Sign up"
    />
);

export const Auth = () => {
    const [mode, setMode] = useState<AuthMode>("login");
    if (mode === "login")
        return (
            <>
                <Login>
                    <p>
                        No account?{" "}
                        <a onClick={() => setMode("register")}>Register here</a>
                    </p>
                </Login>
            </>
        );
    if (mode === "register")
        return (
            <>
                <Register>
                    <p>
                        Already have an account?{" "}
                        <a onClick={() => setMode("login")}>Login here</a>
                    </p>
                </Register>
            </>
        );
};
