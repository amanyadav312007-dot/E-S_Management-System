#ifndef UNIQUE_ERP_DATABASE_HPP
#define UNIQUE_ERP_DATABASE_HPP

#include "models.hpp"
#include <mutex>
#include <memory>

namespace UniqueErp {

class Database {
private:
    std::mutex mtx;
    std::vector<Student> students;
    std::vector<Counselor> counselors;
    std::vector<Trainer> trainers;
    std::vector<Course> courses;
    std::vector<Followup> followups;
    std::vector<EmiPayment> emiPayments;
    std::vector<Examination> examinations;
    std::vector<Certificate> certificates;

    Database(); // Singleton private constructor

public:
    static Database& getInstance();

    // Data Initialization
    void seedData();

    // Statistics API
    std::string getStatsJson();

    // Student CRUD & Queries
    std::string getAllStudentsJson();
    std::string getStudentByIdJson(const std::string& id);
    bool addStudent(const Student& s);

    // Counselor Queries
    std::string getAllCounselorsJson();

    // Trainer Queries
    std::string getAllTrainersJson();

    // Course Queries
    std::string getAllCoursesJson();

    // Followup Queries
    std::string getAllFollowupsJson();

    // Fee & EMI Queries
    std::string getAllEmiPaymentsJson();
    bool recordPayment(const std::string& studentId, double amount);

    // Exam Queries
    std::string getAllExamsJson();

    // Certificate Queries
    std::string getAllCertificatesJson();
    bool canGenerateCertificate(const std::string& studentId);
    std::string generateCertificate(const std::string& studentId);
};

} // namespace UniqueErp

#endif // UNIQUE_ERP_DATABASE_HPP
