const Review = require('../models/Review');
const JobSeekerProfile = require('../models/JobSeekerProfile');

/**
 * Recalculates verified average rating and category breakdowns for a freelancer
 * from all visible Review records.
 */
async function recalculateFreelancerRatings(freelancerUserId) {
  const reviews = await Review.find({
    reviewee: freelancerUserId,
    isHidden: false,
  }).lean();

  const totalReviews = reviews.length;

  if (totalReviews === 0) {
    await JobSeekerProfile.findOneAndUpdate(
      { user: freelancerUserId },
      {
        averageRating: 0,
        totalReviews: 0,
        ratingBreakdown: {
          communication: 0,
          technicalSkills: 0,
          workQuality: 0,
          timeliness: 0,
        },
      }
    );
    return null;
  }

  const sum = reviews.reduce(
    (acc, r) => {
      acc.overall += r.overallRating;
      acc.communication += r.communicationRating;
      acc.technicalSkills += r.technicalSkillsRating;
      acc.workQuality += r.workQualityRating;
      acc.timeliness += r.timelinessRating;
      return acc;
    },
    { overall: 0, communication: 0, technicalSkills: 0, workQuality: 0, timeliness: 0 }
  );

  const round1 = (n) => Math.round((n / totalReviews) * 10) / 10;

  const update = {
    averageRating: round1(sum.overall),
    totalReviews,
    ratingBreakdown: {
      communication: round1(sum.communication),
      technicalSkills: round1(sum.technicalSkills),
      workQuality: round1(sum.workQuality),
      timeliness: round1(sum.timeliness),
    },
  };

  await JobSeekerProfile.findOneAndUpdate({ user: freelancerUserId }, update);
  return update;
}

module.exports = { recalculateFreelancerRatings };
