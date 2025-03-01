import { IonIcon } from "@ionic/react";
import { addOutline } from "ionicons/icons";

export const PlusIcon = () => (
    <IonIcon
        icon={addOutline}
        style={{
            fontSize: "32px",
            color: "var(--ion-color-primary-contrast)",
        }}
    />
);

export const ExtraButton = (p: {
    onClick: () => void;
    content: string;
    icon?: React.ReactElement;
}) => (
    <div
        style={{
            borderRadius: 22,
            border: "none",
            width: "100%",
            padding: 10,
            marginBottom: 22,
            cursor: "pointer",
            marginTop: 0,
        }}
        onClick={p.onClick}
    >
        <div
            style={{
                padding: 0,
                margin: 0,
                gap: 10,
                display: "flex",
                alignItems: "center",
            }}
        >
            {p.icon ? (
                <>
                    <div
                        style={{
                            background: "rgba(160,160,160,0.1)",
                            borderRadius: "50%",
                            padding: 10,
                            fontSize: 32,
                            width: 50,
                            height: 50,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {p.icon}
                    </div>{" "}
                </>
            ) : null}
            <div
                style={{
                    flex: 1,
                    fontWeight: 600,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <div>{p.content}</div>
            </div>
        </div>
    </div>
);
