/**
 * Escape special regular expression characters in user-supplied search strings.
 */
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Parse and validate `page` and `limit` query parameters.
 */
const parsePagination = (query, defaultLimit = 10, maxLimit = 100) => {
    const rawPage = query.page !== undefined ? query.page : "1";
    const rawLimit = query.limit !== undefined ? query.limit : String(defaultLimit);

    const page = Number(rawPage);
    const limit = Number(rawLimit);

    if (!Number.isInteger(page) || page < 1) {
        return { error: "Query parameter 'page' must be a positive integer" };
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > maxLimit) {
        return { error: `Query parameter 'limit' must be an integer between 1 and ${maxLimit}` };
    }

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

/**
 * Parse a `skills` query parameter (comma-separated string or array) into case-insensitive exact regexes.
 */
const parseSkillsFilter = (skillsParam) => {
    const rawList = Array.isArray(skillsParam)
        ? skillsParam.flatMap((item) => String(item).split(","))
        : String(skillsParam).split(",");

    const cleaned = rawList
        .map((skill) => skill.trim())
        .filter(Boolean);

    if (cleaned.length === 0) {
        return { error: "Query parameter 'skills' must contain at least one non-empty skill" };
    }

    return {
        skillRegexes: cleaned.map((skill) => new RegExp(`^${escapeRegex(skill)}$`, "i"))
    };
};

module.exports = {
    escapeRegex,
    parsePagination,
    parseSkillsFilter
};
