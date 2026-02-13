// matching/Effects.js

import { useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

/*
    RESPONSIBILITIES OF THIS FILE
    --------------------------------
    1. Fetch job data when job exists
    2. Fetch matching count (locked or unlocked)
    3. Fetch subscription plans (only when needed)
    4. Fetch full matching list ONLY after payment
    5. Reset temporary payment / matching states on blur
*/

const Effects = ({
    userId,
    appLanguage,

    /* FLAGS */
    isJobAdded,
    userData,

    /* DATA */
    getJobData,
    getMyMatchingData,

    /* ACTIONS */
    getMyJobData,
    getMyMatchingAction,
    getAllPlans,
    ClearPaymentStatus,
    ClearStatusMatching,
}) => {

    const isPaidUser = userData?.paymentDetails === 1;

    /* ======================================================
       1️⃣ FETCH JOB DATA (WHEN JOB EXISTS)
    ======================================================= */
    useEffect(() => {
        if (!userId || isJobAdded !== 1) return;

        getMyJobData({
            id: userId,
            languageType: appLanguage,
        });
    }, [userId, isJobAdded]);

    /* ======================================================
       2️⃣ FETCH MATCHING COUNT (LOCKED OR UNLOCKED)
       - This API is SAFE before payment
    ======================================================= */
    useEffect(() => {
        if (!userId || isJobAdded !== 1) return;

        getMyMatchingAction({
            doctorId: userId,
            languageType: appLanguage,
            onlyCount: true, // IMPORTANT: backend already supports this
        });
    }, [userId, isJobAdded]);

    /* ======================================================
       3️⃣ FETCH FULL MATCHING LIST (ONLY IF PAID)
    ======================================================= */
    useEffect(() => {
        if (!userId || !isPaidUser || isJobAdded !== 1) return;

        getMyMatchingAction({
            doctorId: userId,
            languageType: appLanguage,
        });
    }, [userId, isPaidUser]);

    /* ======================================================
       4️⃣ FETCH SUBSCRIPTION PLANS (ON DEMAND)
       - Loaded once when screen is focused
    ======================================================= */
    useFocusEffect(
        useCallback(() => {
            getAllPlans({
                subscriptionType: 'CLINICSUBSCRIPTION',
                appLanguage,
            });

            return () => {
                /* CLEANUP ON BLUR */
                ClearPaymentStatus();
                ClearStatusMatching();
            };
        }, [])
    );

    return null; // EFFECT-ONLY FILE
};

export default Effects;
