import { firebaseSetupMessage, firebaseEnabled } from "../env";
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
        <div style={{ gap: "12px", display: "flex", flexDirection: "column" }}>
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
            <button
                style={{ marginTop: "20px" }}
                onClick={() => p.onClick(data)}
            >
                {p.content}
            </button>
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
    if (!firebaseEnabled)
        return (
            <div id="container">
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        maxWidth: 420,
                    }}
                >
                    <h1>Firebase setup required</h1>
                    <p>
                        Add the Firebase env vars from the README to your local
                        <code> .env</code> file before using auth and
                        persistence.
                    </p>
                    <p>{firebaseSetupMessage}</p>
                </div>
            </div>
        );
    if (mode === "login")
        return (
            <div id="container">
                <Login>
                    <p style={{ maxWidth: 200, textAlign: "center" }}>
                        No account? {"You may register "}
                        <a onClick={() => setMode("register")}>here</a>
                    </p>
                </Login>
            </div>
        );
    if (mode === "register")
        return (
            <div id="container">
                <Register>
                    <p style={{ maxWidth: 200, textAlign: "center" }}>
                        Already have an account? You may {"sign in "}
                        <a onClick={() => setMode("login")}>here</a>
                    </p>
                </Register>
            </div>
        );
};
