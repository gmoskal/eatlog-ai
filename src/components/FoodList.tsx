import React, { useState, useEffect } from "react";
import {
    DragDropContext,
    Droppable,
    Draggable,
    DropResult,
} from "@hello-pangea/dnd";
import { ExtFoodLog } from "../useFoodLogger";
import { FoodLogCard, Kcal } from "./FoodLogCard";

type FoodListProps = {
    data: Array<ExtFoodLog>;
    setData: (v: Array<ExtFoodLog>) => void;
    collapsed?: boolean;
};

export const FoodList = (p: FoodListProps) => {
    const [foodData, setFoodData] = useState<Array<ExtFoodLog>>(p.data);

    useEffect(() => {
        setFoodData(p.data);
    }, [p.data]);

    const total = foodData.reduce((acc, l) => acc + l.kcal, 0);

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) return;
        const reordered = Array.from(foodData);
        const [removed] = reordered.splice(result.source.index, 1);
        reordered.splice(result.destination.index, 0, removed);
        setFoodData(reordered);
        p.setData(reordered);
    };

    return (
        <div
            style={{
                zIndex: 0,
                width: "100%",
                maxHeight: p.collapsed ? "100px" : "700px",
                overflowY: p.collapsed ? "hidden" : "auto",
                transition: "all 0.3s ease-in-out",
            }}
        >
            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="food-list">
                    {(provided) => (
                        <div
                            {...provided.droppableProps}
                            ref={provided.innerRef}
                            style={
                                p.collapsed
                                    ? {
                                          position: "relative",
                                          //   width: collapsedContainerWidth,
                                          height: "100px",
                                          margin: "0 auto",
                                          borderRadius: 16,
                                          marginBottom: 40,
                                          background: "transparent",
                                          width: "100%",
                                          transition:
                                              "all 0.8s ease, background 0.3s ease-in-out",
                                      }
                                    : {
                                          position: "static",
                                          background: foodData.length
                                              ? "linear-gradient(135deg, #141414 0%, #141414 100%)"
                                              : "transparent",
                                          borderRadius: 16,
                                          paddingBottom: "14px",
                                          transition:
                                              "all 0.8s ease, background 0.3s ease-in-out",
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: "8px",
                                          margin: "0 auto",
                                          minHeight: 60,
                                          paddingTop: 10,
                                      }
                            }
                        >
                            {foodData.length ? (
                                foodData.map((e, i) => (
                                    <Draggable
                                        key={e.id}
                                        draggableId={e.id.toString()}
                                        index={i}
                                    >
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                style={
                                                    p.collapsed
                                                        ? {
                                                              position:
                                                                  "absolute",
                                                              left: `${
                                                                  i * 36
                                                              }px`,
                                                              top: 0,
                                                              //   top: 0,
                                                              width: "60px",
                                                              height: "60px",
                                                              overflow:
                                                                  "hidden",
                                                              transition:
                                                                  "all 2.3s ease",
                                                              opacity:
                                                                  snapshot.isDragging
                                                                      ? 0.29
                                                                      : 1,
                                                              zIndex: 1000 + i,
                                                              ...provided
                                                                  .draggableProps
                                                                  .style,
                                                          }
                                                        : {
                                                              userSelect:
                                                                  "none",
                                                              transition:
                                                                  "all 2.3s ease",
                                                              opacity:
                                                                  snapshot.isDragging
                                                                      ? 0.29
                                                                      : 1,
                                                              ...provided
                                                                  .draggableProps
                                                                  .style,
                                                          }
                                                }
                                            >
                                                <FoodLogCard
                                                    data={e}
                                                    locked={Boolean(
                                                        p.collapsed
                                                    )}
                                                />
                                            </div>
                                        )}
                                    </Draggable>
                                ))
                            ) : (
                                <h2
                                    style={{
                                        fontSize: 40,
                                        position: "relative",
                                        top: -10,
                                        textAlign: "center",
                                    }}
                                >
                                    😋
                                </h2>
                            )}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
            {total > 0 && (
                <div
                    style={{
                        paddingRight: 16,
                        // marginTop: "14px",
                        marginTop: p.collapsed ? -60 : 14,
                        position: "relative",
                        top: p.collapsed ? -62 : 0,
                        alignItems: "flex-end",
                        justifyContent: "flex-end",
                        display: "flex",
                        right: 0,
                        width: "100%",
                    }}
                >
                    <Kcal v={total} />
                </div>
            )}
        </div>
    );
};
