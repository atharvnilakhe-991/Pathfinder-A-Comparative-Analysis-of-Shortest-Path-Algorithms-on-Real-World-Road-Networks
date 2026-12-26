cmake_minimum_required(VERSION 3.15)

project(Pathfinder)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(
    ${PROJECT_SOURCE_DIR}/include
)

add_library(
    pathfinder_core
    STATIC
    src/Graph.cpp
    src/Dijkstra.cpp
    src/AStar.cpp
    src/BellmanFord.cpp
    src/BFS.cpp
    src/BidirectionalSearch.cpp
    src/FloydWarshall.cpp
    src/Benchmark.cpp
)

add_executable(
    pathfinder
    main.cpp
)
target_link_libraries(pathfinder PRIVATE pathfinder_core)

add_executable(
    test_runner
    tests/test_main.cpp
)
target_link_libraries(test_runner PRIVATE pathfinder_core)