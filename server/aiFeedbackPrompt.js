function buildPrompt(job, resumeText) {
  return `
    Compare this resume with the job posting below.

    Only use information from the resume and the job posting.
    Do not assume the candidate has skills or experience that are not written in the resume.

    Organize the feedback using exactly these three section titles:

    STRENGTHS FOR THIS JOB
    Give three numbered points.

    MISSING OR WEAK AREAS
    Give three numbered points.

    RECOMMENDATIONS
    Give three numbered points.

    Write in plain text. Do not use Markdown, hashtags, or asterisks.
    Put each point on a separate line.

    Job title:
    ${job.title}

    Company:
    ${job.company}

    Job description:
    ${job.description}

    Resume:
    ${resumeText}
  `;
}

module.exports = { buildPrompt };