export const getHomeLink = () => `/app/home`;
export const getAddLink = () => `/app/add`;

export const getBiomarkerDetailLink = ({
    biomarkerId
}: {
    biomarkerId: string;
}) => `/biomarker/${biomarkerId}`;

export const getBiomarkerEditRecordLink = ({
    biomarkerId,
    recordId
}: {
    biomarkerId: string;
    recordId: string;
}) => `/biomarker/${biomarkerId}/${recordId}`;

export const getBiomarkerAddRecordLink = ({
    biomarkerId
}: {
    biomarkerId: string;
}) => `/add/${biomarkerId}`;
