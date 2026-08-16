#include "database.hpp"
#include <sstream>
#include <algorithm>

namespace UniqueErp {

Database& Database::getInstance() {
    static Database instance;
    return instance;
}

Database::Database() {
    seedData();
}

void Database::seedData() {
    std::lock_guard<std::mutex> lock(mtx);

    // Seed Courses
    courses = {
        {"CRS-001", "Data Analytics", "6 Months", 45000, 6, 85, "Data & AI", "Active", "Master SQL, Python, PowerBI, Excel, and Machine Learning algorithms."},
        {"CRS-002", "Python Programming", "4 Months", 35000, 5, 62, "Programming", "Active", "Comprehensive Python scripting, OOPs principles, Django framework."},
        {"CRS-003", "Full Stack Development", "6 Months", 65000, 6, 110, "Web Engineering", "Active", "Build production MERN stack apps with modern DevOps deployment."},
        {"CRS-004", "UI/UX Design", "4 Months", 40000, 5, 45, "Design", "Active", "Figma wireframing, interactive prototyping, user research methodologies."},
        {"CRS-005", "Cyber Security", "6 Months", 55000, 4, 52, "Security", "Active", "Ethical hacking, network security, penetration testing, malware analysis."},
        {"CRS-006", "Cloud Computing & DevOps", "6 Months", 60000, 4, 71, "Cloud", "Active", "AWS cloud infrastructure, Docker containers, Kubernetes, CI/CD pipelines."}
    };

    // Seed Counselors
    counselors = {
        {"CNS-001", "Rahul Sharma", "+91 98765 11111", "rahul.s@uniqueerp.com", 185, 92, 24, 1080000, "Active"},
        {"CNS-002", "Neha Singh", "+91 98765 22222", "neha.s@uniqueerp.com", 210, 105, 28, 1260000, "Active"},
        {"CNS-003", "Amit Sharma", "+91 98765 33333", "amit.s@uniqueerp.com", 160, 75, 18, 810000, "Active"},
        {"CNS-004", "Pooja Mehta", "+91 98765 44444", "pooja.m@uniqueerp.com", 195, 98, 25, 1125000, "Active"}
    };

    // Seed Trainers
    trainers = {
        {"TRN-001", "Vikram Malhotra", "+91 91111 22222", "vikram.m@uniqueerp.com", "Data Science & Analytics", "8 Years", 42, 34, 8, 72, "Active"},
        {"TRN-002", "Rohan Kapoor", "+91 92222 33333", "rohan.k@uniqueerp.com", "Python & DevOps", "6 Years", 38, 30, 8, 68, "Active"},
        {"TRN-003", "Siddharth Joshi", "+91 93333 44444", "siddharth.j@uniqueerp.com", "Full Stack Web Engineering", "7 Years", 48, 38, 10, 64, "Active"},
        {"TRN-004", "Anjali Gupta", "+91 94444 55555", "anjali.g@uniqueerp.com", "UI/UX & Product Design", "5 Years", 32, 22, 10, 82, "Active"}
    };

    // Seed Students
    students = {
        {
            "STU001", "Aman Singh", "aman.singh@gmail.com", "+91 98765 43210",
            "Data Analytics", "CRS-001", "Rahul Sharma", "CNS-001", "Vikram Malhotra", "TRN-001",
            "2025-11-15", "EMI", 45000, 30000, 15000, 65, "Active", "Pass", 82, "Generated", "CERT-2026-001",
            {
                {1, "Excel & Financial Analytics", "Completed"},
                {2, "SQL Database Querying", "Completed"},
                {3, "Python for Data Science", "Completed"},
                {4, "PowerBI Visualization", "Completed"},
                {5, "Machine Learning Basics", "In Progress"},
                {6, "Capstone Project & Viva", "Pending"}
            }
        },
        {
            "STU002", "Priya Verma", "priya.v@yahoo.com", "+91 98123 45678",
            "Python Programming", "CRS-002", "Neha Singh", "CNS-002", "Rohan Kapoor", "TRN-002",
            "2026-01-10", "One-Time", 35000, 35000, 0, 88, "Active", "Pass", 91, "Generated", "CERT-2026-002",
            {
                {1, "Python Fundamentals", "Completed"},
                {2, "OOPs & Data Structures", "Completed"},
                {3, "Django Web Framework", "Completed"},
                {4, "REST API Integration", "Completed"},
                {5, "Real-world Project", "In Progress"}
            }
        },
        {
            "STU003", "Rohit Kumar", "rohit.k@gmail.com", "+91 97654 32109",
            "Full Stack Development", "CRS-003", "Amit Sharma", "CNS-003", "Siddharth Joshi", "TRN-003",
            "2026-02-01", "EMI", 65000, 20000, 45000, 35, "Pending", "Pending", 0, "Not Eligible", "",
            {
                {1, "HTML5, CSS3 & Tailwind", "Completed"},
                {2, "JavaScript ES6+", "Completed"},
                {3, "React Frontend Framework", "In Progress"},
                {4, "Node.js & Express API", "Pending"},
                {5, "MongoDB & Database Systems", "Pending"}
            }
        }
    };

    // Seed Followups
    followups = {
        {"FLP-101", "Manish Sharma", "+91 98111 22334", "Rahul Sharma", "2026-08-16", "14 mins", "Interested", "2026-08-18", "Pending"},
        {"FLP-102", "Ritu Aggarwal", "+91 98222 33445", "Neha Singh", "2026-08-15", "8 mins", "Need Fee Details", "2026-08-17", "Scheduled"},
        {"FLP-103", "Aditya Joshi", "+91 98333 44556", "Amit Sharma", "2026-08-14", "20 mins", "Parent Discussion Required", "2026-08-19", "Pending"},
        {"FLP-104", "Simran Kaur", "+91 98444 55667", "Pooja Mehta", "2026-08-16", "10 mins", "Admission Confirmed", "2026-08-17", "Completed"}
    };

    // Seed EMI Payments
    emiPayments = {
        {"EMI-201", "STU001", "Aman Singh", "Data Analytics", 1, 7500, "2025-12-15", "2025-12-14", "Paid"},
        {"EMI-202", "STU001", "Aman Singh", "Data Analytics", 2, 7500, "2026-01-15", "2026-01-15", "Paid"},
        {"EMI-203", "STU001", "Aman Singh", "Data Analytics", 3, 7500, "2026-02-15", "2026-02-14", "Paid"},
        {"EMI-204", "STU001", "Aman Singh", "Data Analytics", 4, 7500, "2026-03-15", "2026-03-12", "Paid"},
        {"EMI-205", "STU001", "Aman Singh", "Data Analytics", 5, 7500, "2026-08-15", "", "Pending"},
        {"EMI-206", "STU003", "Rohit Kumar", "Full Stack Development", 2, 11000, "2026-08-01", "", "Overdue"}
    };

    // Seed Examinations
    examinations = {
        {"EXM-501", "STU001", "Aman Singh", "Data Analytics", "2026-07-28", 82, 100, "Pass", "Completed"},
        {"EXM-502", "STU002", "Priya Verma", "Python Programming", "2026-07-30", 91, 100, "Pass", "Completed"},
        {"EXM-503", "STU003", "Rohit Kumar", "Full Stack Development", "2026-08-25", 0, 100, "Pending", "Upcoming"}
    };

    // Seed Certificates
    certificates = {
        {"CRT-901", "CERT-2026-001", "STU001", "Aman Singh", "Data Analytics", "Pass", 82, "2026-08-01", "Generated"},
        {"CRT-902", "CERT-2026-002", "STU002", "Priya Verma", "Python Programming", "Pass", 91, "2026-08-02", "Generated"}
    };
}

std::string Database::getStatsJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "{"
       << "\"totalStudents\":425,"
       << "\"activeStudents\":312,"
       << "\"totalCounselors\":" << counselors.size() << ","
       << "\"totalTrainers\":" << trainers.size() << ","
       << "\"todaysCalls\":86,"
       << "\"todaysFollowups\":47,"
       << "\"todaysAdmissions\":8,"
       << "\"pendingEmi\":34,"
       << "\"totalRevenue\":12500000,"
       << "\"collectedAmount\":9500000,"
       << "\"outstandingAmount\":3000000,"
       << "\"overduePayments\":6"
       << "}";
    return ss.str();
}

std::string Database::getAllStudentsJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < students.size(); ++i) {
        ss << students[i].toJson();
        if (i + 1 < students.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

std::string Database::getStudentByIdJson(const std::string& id) {
    std::lock_guard<std::mutex> lock(mtx);
    for (const auto& s : students) {
        if (s.id == id) return s.toJson();
    }
    return "{}";
}

bool Database::addStudent(const Student& s) {
    std::lock_guard<std::mutex> lock(mtx);
    students.push_back(s);
    return true;
}

std::string Database::getAllCounselorsJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < counselors.size(); ++i) {
        ss << counselors[i].toJson();
        if (i + 1 < counselors.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

std::string Database::getAllTrainersJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < trainers.size(); ++i) {
        ss << trainers[i].toJson();
        if (i + 1 < trainers.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

std::string Database::getAllCoursesJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < courses.size(); ++i) {
        ss << courses[i].toJson();
        if (i + 1 < courses.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

std::string Database::getAllFollowupsJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < followups.size(); ++i) {
        ss << followups[i].toJson();
        if (i + 1 < followups.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

std::string Database::getAllEmiPaymentsJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < emiPayments.size(); ++i) {
        ss << emiPayments[i].toJson();
        if (i + 1 < emiPayments.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

bool Database::recordPayment(const std::string& studentId, double amount) {
    std::lock_guard<std::mutex> lock(mtx);
    for (auto& s : students) {
        if (s.id == studentId) {
            s.paidFee += amount;
            s.remainingFee = std::max(0.0, s.totalFee - s.paidFee);
            return true;
        }
    }
    return false;
}

std::string Database::getAllExamsJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < examinations.size(); ++i) {
        ss << examinations[i].toJson();
        if (i + 1 < examinations.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

std::string Database::getAllCertificatesJson() {
    std::lock_guard<std::mutex> lock(mtx);
    std::ostringstream ss;
    ss << "[";
    for (size_t i = 0; i < certificates.size(); ++i) {
        ss << certificates[i].toJson();
        if (i + 1 < certificates.size()) ss << ",";
    }
    ss << "]";
    return ss.str();
}

bool Database::canGenerateCertificate(const std::string& studentId) {
    std::lock_guard<std::mutex> lock(mtx);
    for (const auto& s : students) {
        if (s.id == studentId) {
            return (s.progress == 100 && s.examResult == "Pass");
        }
    }
    return false;
}

std::string Database::generateCertificate(const std::string& studentId) {
    std::lock_guard<std::mutex> lock(mtx);
    for (auto& s : students) {
        if (s.id == studentId) {
            if (s.progress < 100 || s.examResult != "Pass") {
                return "{\"status\":\"error\",\"message\":\"Student has not completed 100% course or passed examination.\"}";
            }
            std::string certId = "CERT-2026-0" + std::to_string(certificates.size() + 1);
            s.certificateStatus = "Generated";
            s.certificateId = certId;
            Certificate cert = {"CRT-" + std::to_string(900 + certificates.size() + 1), certId, s.id, s.name, s.course, "Pass", s.examMarks, "2026-08-17", "Generated"};
            certificates.push_back(cert);
            return cert.toJson();
        }
    }
    return "{\"status\":\"error\",\"message\":\"Student ID not found.\"}";
}

} // namespace UniqueErp
