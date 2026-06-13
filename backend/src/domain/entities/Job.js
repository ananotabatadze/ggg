class Job {
    constructor({
        id,
        title,
        company,
        location,
        type,
        category,
        experience,
        salary,
        description,
        fullDescription,
        requirements,
        benefits,
        companyInfo,
        applicationsCount,
        postedAt,
        createdAt,
        updatedAt,
        isFavorite
    }) {
        this.id = id;
        this.title = title;
        this.company = company;
        this.location = location;
        this.type = type;
        this.category = category;
        this.experience = experience;
        this.salary = salary;
        this.description = description;
        this.fullDescription = fullDescription;
        this.requirements = requirements;
        this.benefits = benefits;
        this.companyInfo = companyInfo;
        this.applicationsCount = applicationsCount;
        this.postedAt = postedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.isFavorite = isFavorite || false;
    }

    toJSON() {
        return {
            id: this.id,
            title: this.title,
            company: this.company,
            location: this.location,
            type: this.type,
            category: this.category,
            experience: this.experience,
            salary: this.salary,
            description: this.description,
            fullDescription: this.fullDescription,
            requirements: this.requirements,
            benefits: this.benefits,
            companyInfo: this.companyInfo,
            applicationsCount: this.applicationsCount,
            postedAt: this.postedAt,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            isFavorite: this.isFavorite
        };
    }
}

module.exports = Job;
