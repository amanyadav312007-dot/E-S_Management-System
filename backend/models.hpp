#ifndef UNIQUE_ERP_MODELS_HPP
#define UNIQUE_ERP_MODELS_HPP

#include <string>
#include <vector>
#include <sstream>
#include <iomanip>

namespace UniqueErp {

struct ModuleProgress {
    int id;
    std::string name;
    std::string status; // "Completed", "In Progress", "Pending"

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{\"id\":" << id 
           << ",\"name\":\"" << name << "\""
           << ",\"status\":\"" << status << "\"}";
        return ss.str();
    }
};

struct Student {
    std::string id;
    std::string name;
    std::string email;
    std::string mobile;
    std::string course;
    std::string courseId;
    std::string counselor;
    std::string counselorId;
    std::string trainer;
    std::string trainerId;
    std::string enrollmentDate;
    std::string paymentMode; // "One-Time", "EMI"
    double totalFee;
    double paidFee;
    double remainingFee;
    int progress; // 0-100
    std::string status; // "Active", "Pending", "Completed", "Dropped"
    std::string examResult; // "Pass", "Fail", "Pending"
    int examMarks;
    std::string certificateStatus; // "Not Eligible", "Pending", "Generated", "Issued", "Collected"
    std::string certificateId;
    std::vector<ModuleProgress> modules;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"name\":\"" << name << "\","
           << "\"email\":\"" << email << "\","
           << "\"mobile\":\"" << mobile << "\","
           << "\"course\":\"" << course << "\","
           << "\"courseId\":\"" << courseId << "\","
           << "\"counselor\":\"" << counselor << "\","
           << "\"counselorId\":\"" << counselorId << "\","
           << "\"trainer\":\"" << trainer << "\","
           << "\"trainerId\":\"" << trainerId << "\","
           << "\"enrollmentDate\":\"" << enrollmentDate << "\","
           << "\"paymentMode\":\"" << paymentMode << "\","
           << "\"totalFee\":" << totalFee << ","
           << "\"paidFee\":" << paidFee << ","
           << "\"remainingFee\":" << remainingFee << ","
           << "\"progress\":" << progress << ","
           << "\"status\":\"" << status << "\","
           << "\"examResult\":\"" << examResult << "\","
           << "\"examMarks\":" << examMarks << ","
           << "\"certificateStatus\":\"" << certificateStatus << "\","
           << "\"certificateId\":\"" << certificateId << "\","
           << "\"modules\":[";
        for (size_t i = 0; i < modules.size(); ++i) {
            ss << modules[i].toJson();
            if (i + 1 < modules.size()) ss << ",";
        }
        ss << "]}";
        return ss.str();
    }
};

struct Counselor {
    std::string id;
    std::string name;
    std::string phone;
    std::string email;
    int calls;
    int followups;
    int admissions;
    double revenue;
    std::string status;

    double getConversionRate() const {
        return calls > 0 ? ((double)admissions / calls) * 100.0 : 0.0;
    }

    std::string toJson() const {
        std::ostringstream ss;
        ss << std::fixed << std::setprecision(1);
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"name\":\"" << name << "\","
           << "\"phone\":\"" << phone << "\","
           << "\"email\":\"" << email << "\","
           << "\"calls\":" << calls << ","
           << "\"followups\":" << followups << ","
           << "\"admissions\":" << admissions << ","
           << "\"revenue\":" << revenue << ","
           << "\"conversionRate\":" << getConversionRate() << ","
           << "\"status\":\"" << status << "\""
           << "}";
        return ss.str();
    }
};

struct Trainer {
    std::string id;
    std::string name;
    std::string phone;
    std::string email;
    std::string subject;
    std::string experience;
    int studentsAssigned;
    int activeStudents;
    int completedStudents;
    int avgProgress;
    std::string status;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"name\":\"" << name << "\","
           << "\"phone\":\"" << phone << "\","
           << "\"email\":\"" << email << "\","
           << "\"subject\":\"" << subject << "\","
           << "\"experience\":\"" << experience << "\","
           << "\"studentsAssigned\":" << studentsAssigned << ","
           << "\"activeStudents\":" << activeStudents << ","
           << "\"completedStudents\":" << completedStudents << ","
           << "\"avgProgress\":" << avgProgress << ","
           << "\"status\":\"" << status << "\""
           << "}";
        return ss.str();
    }
};

struct Course {
    std::string id;
    std::string name;
    std::string duration;
    double fee;
    int modulesCount;
    int enrolledStudents;
    std::string category;
    std::string status;
    std::string description;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"name\":\"" << name << "\","
           << "\"duration\":\"" << duration << "\","
           << "\"fee\":" << fee << ","
           << "\"modulesCount\":" << modulesCount << ","
           << "\"enrolledStudents\":" << enrolledStudents << ","
           << "\"category\":\"" << category << "\","
           << "\"status\":\"" << status << "\","
           << "\"description\":\"" << description << "\""
           << "}";
        return ss.str();
    }
};

struct Followup {
    std::string id;
    std::string studentName;
    std::string mobile;
    std::string counselorName;
    std::string callDate;
    std::string duration;
    std::string feedback;
    std::string nextFollowupDate;
    std::string status;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"studentName\":\"" << studentName << "\","
           << "\"mobile\":\"" << mobile << "\","
           << "\"counselorName\":\"" << counselorName << "\","
           << "\"callDate\":\"" << callDate << "\","
           << "\"duration\":\"" << duration << "\","
           << "\"feedback\":\"" << feedback << "\","
           << "\"nextFollowupDate\":\"" << nextFollowupDate << "\","
           << "\"status\":\"" << status << "\""
           << "}";
        return ss.str();
    }
};

struct EmiPayment {
    std::string id;
    std::string studentId;
    std::string studentName;
    std::string courseName;
    int emiNumber;
    double amount;
    std::string dueDate;
    std::string paymentDate;
    std::string status;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"studentId\":\"" << studentId << "\","
           << "\"studentName\":\"" << studentName << "\","
           << "\"courseName\":\"" << courseName << "\","
           << "\"emiNumber\":" << emiNumber << ","
           << "\"amount\":" << amount << ","
           << "\"dueDate\":\"" << dueDate << "\","
           << "\"paymentDate\":\"" << paymentDate << "\","
           << "\"status\":\"" << status << "\""
           << "}";
        return ss.str();
    }
};

struct Examination {
    std::string id;
    std::string studentId;
    std::string studentName;
    std::string courseName;
    std::string examDate;
    int marks;
    int totalMarks;
    std::string result;
    std::string status;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"studentId\":\"" << studentId << "\","
           << "\"studentName\":\"" << studentName << "\","
           << "\"courseName\":\"" << courseName << "\","
           << "\"examDate\":\"" << examDate << "\","
           << "\"marks\":" << marks << ","
           << "\"totalMarks\":" << totalMarks << ","
           << "\"result\":\"" << result << "\","
           << "\"status\":\"" << status << "\""
           << "}";
        return ss.str();
    }
};

struct Certificate {
    std::string id;
    std::string certificateId;
    std::string studentId;
    std::string studentName;
    std::string courseName;
    std::string examResult;
    int marks;
    std::string issueDate;
    std::string status;

    std::string toJson() const {
        std::ostringstream ss;
        ss << "{"
           << "\"id\":\"" << id << "\","
           << "\"certificateId\":\"" << certificateId << "\","
           << "\"studentId\":\"" << studentId << "\","
           << "\"studentName\":\"" << studentName << "\","
           << "\"courseName\":\"" << courseName << "\","
           << "\"examResult\":\"" << examResult << "\","
           << "\"marks\":" << marks << ","
           << "\"issueDate\":\"" << issueDate << "\","
           << "\"status\":\"" << status << "\""
           << "}";
        return ss.str();
    }
};

} // namespace UniqueErp

#endif // UNIQUE_ERP_MODELS_HPP
