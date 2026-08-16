#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <thread>
#include <winsock2.h>
#include <ws2tcpip.h>

#include "database.hpp"

#pragma comment(lib, "ws2_32.lib")

namespace UniqueErp {

std::string getMimeType(const std::string& path) {
    if (path.rfind(".html") != std::string::npos) return "text/html";
    if (path.rfind(".js") != std::string::npos) return "application/javascript";
    if (path.rfind(".css") != std::string::npos) return "text/css";
    if (path.rfind(".json") != std::string::npos) return "application/json";
    if (path.rfind(".png") != std::string::npos) return "image/png";
    if (path.rfind(".jpg") != std::string::npos) return "image/jpeg";
    if (path.rfind(".svg") != std::string::npos) return "image/svg+xml";
    return "text/plain";
}

void handleClient(SOCKET clientSocket, const std::string& rootPath) {
    char buffer[4096] = {0};
    int bytesReceived = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);
    if (bytesReceived <= 0) {
        closesocket(clientSocket);
        return;
    }

    std::string request(buffer, bytesReceived);
    std::istringstream requestStream(request);
    std::string method, path, protocol;
    requestStream >> method >> path >> protocol;

    std::cout << "[C++ Backend] " << method << " " << path << std::endl;

    std::ostringstream responseStream;

    // Handle REST API Endpoints
    if (path.rfind("/api/v1/", 0) == 0) {
        std::string jsonResult = "{}";
        int status = 200;

        if (path == "/api/v1/stats") {
            jsonResult = Database::getInstance().getStatsJson();
        } else if (path == "/api/v1/students") {
            jsonResult = Database::getInstance().getAllStudentsJson();
        } else if (path == "/api/v1/counselors") {
            jsonResult = Database::getInstance().getAllCounselorsJson();
        } else if (path == "/api/v1/trainers") {
            jsonResult = Database::getInstance().getAllTrainersJson();
        } else if (path == "/api/v1/courses") {
            jsonResult = Database::getInstance().getAllCoursesJson();
        } else if (path == "/api/v1/followups") {
            jsonResult = Database::getInstance().getAllFollowupsJson();
        } else if (path == "/api/v1/fee-emi") {
            jsonResult = Database::getInstance().getAllEmiPaymentsJson();
        } else if (path == "/api/v1/exams") {
            jsonResult = Database::getInstance().getAllExamsJson();
        } else if (path == "/api/v1/certificates") {
            jsonResult = Database::getInstance().getAllCertificatesJson();
        } else {
            status = 404;
            jsonResult = "{\"error\":\"API Route Not Found\"}";
        }

        responseStream << "HTTP/1.1 " << status << " OK\r\n"
                       << "Content-Type: application/json\r\n"
                       << "Content-Length: " << jsonResult.length() << "\r\n"
                       << "Access-Control-Allow-Origin: *\r\n"
                       << "Connection: close\r\n\r\n"
                       << jsonResult;

    } else {
        // Handle Static File Serving
        if (path == "/") path = "/index.html";

        std::string filePath = rootPath + path;
        std::ifstream file(filePath, std::ios::binary);

        if (file) {
            std::ostringstream contentStream;
            contentStream << file.rdbuf();
            std::string content = contentStream.str();
            std::string mimeType = getMimeType(filePath);

            responseStream << "HTTP/1.1 200 OK\r\n"
                           << "Content-Type: " << mimeType << "\r\n"
                           << "Content-Length: " << content.length() << "\r\n"
                           << "Connection: close\r\n\r\n"
                           << content;
        } else {
            std::string notFound = "<html><body><h1>404 Not Found</h1></body></html>";
            responseStream << "HTTP/1.1 404 Not Found\r\n"
                           << "Content-Type: text/html\r\n"
                           << "Content-Length: " << notFound.length() << "\r\n"
                           << "Connection: close\r\n\r\n"
                           << notFound;
        }
    }

    std::string responseString = responseStream.str();
    send(clientSocket, responseString.c_str(), static_cast<int>(responseString.length()), 0);
    closesocket(clientSocket);
}

} // namespace UniqueErp

int main() {
    std::cout << "========================================================\n";
    std::cout << "          UNIQUE ERP - High Performance C++ Server       \n";
    std::cout << "========================================================\n";

    // Initialize Winsock
    WSADATA wsaData;
    if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
        std::cerr << "[Error] Failed to initialize Winsock.\n";
        return 1;
    }

    SOCKET serverSocket = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (serverSocket == INVALID_SOCKET) {
        std::cerr << "[Error] Failed to create socket.\n";
        WSACleanup();
        return 1;
    }

    sockaddr_in serverAddr;
    serverAddr.sin_family = AF_INET;
    serverAddr.sin_addr.s_addr = INADDR_ANY;
    serverAddr.sin_port = htons(8080); // Listen on port 8080

    if (bind(serverSocket, (sockaddr*)&serverAddr, sizeof(serverAddr)) == SOCKET_ERROR) {
        std::cerr << "[Error] Bind failed on port 8080. Code: " << WSAGetLastError() << "\n";
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    if (listen(serverSocket, SOMAXCONN) == SOCKET_ERROR) {
        std::cerr << "[Error] Listen failed.\n";
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    std::cout << "[C++ Backend] Server running on http://localhost:8080\n";
    std::cout << "[C++ Backend] Ready to handle REST API & Static files!\n";
    std::cout << "--------------------------------------------------------\n";

    // Pre-initialize singleton database
    UniqueErp::Database::getInstance();

    std::string rootDirectory = "."; // Current directory for static assets

    while (true) {
        SOCKET clientSocket = accept(serverSocket, NULL, NULL);
        if (clientSocket != INVALID_SOCKET) {
            std::thread(UniqueErp::handleClient, clientSocket, rootDirectory).detach();
        }
    }

    closesocket(serverSocket);
    WSACleanup();
    return 0;
}
