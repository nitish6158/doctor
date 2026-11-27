import { WindowWidth as wp, Colors, ResponsiveFont, Fonts } from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const MyquestionsStyles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    topView: {
        flex: 1.5,
        justifyContent: 'space-around',
        alignItems: 'center',
        flexDirection: 'row',
    },
    bottomView: {
        flex: 8.5,
    },
    matchingIcon: {
        width: wp * 45 / 100,
        height: wp * 45 / 100,
        resizeMode: 'contain',
    },
    tabNameContainer: {
        width: '65%',
        alignItems: 'center',
        alignItems: 'flex-start'
    },
    tabNameContainer1: {
        width: '35%',
        alignItems: 'center',
        alignItems: 'flex-start'
    },
    cardWrapper: {
        width: '100%',
        alignItems: 'center',
        paddingTop: '5%',
    },

    questionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '4%',
    },

    iconWithText: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },

    questionIcon: {
        width: wp * 10 / 100,
        height: wp * 10 / 100,
        marginRight: 10,
        marginTop: 5,
    },

    questionText: {
        flex: 1,
        fontSize: ResponsiveFont(15),
        fontFamily: Fonts.SemiBold,
        color: Colors.black,
        // flexWrap: 'wrap',
        textAlign:'left',
        marginTop: 5.5,
    },

    actionIcons: {
        flexDirection: 'row-reverse',
        width: wp * 18 / 100,
        justifyContent: 'space-between'
    },

    actionIcon: {
        width: wp * 3.5 / 100,
        height: wp * 3.5 / 100,
    },

    optionBox: {
        width: '100%',
        borderWidth: 0.5,
        borderColor: Colors.blue,
        borderRadius: 8,
        paddingVertical: '3%',
        paddingHorizontal: '4%',
        marginBottom: '3%',
    },

    optionText: {
        fontSize: ResponsiveFont(14),
        fontFamily: Fonts.SemiBold,
        color: Colors.black,
        textAlign:"left"
    },
    sectionTitle: {
        width: '95%',
        fontSize: ResponsiveFont(16),
        fontFamily: Fonts.Bold,
        color: Colors.black,
        marginBottom: 10,
        textAlign:'left'
    },


    addButton: {
        backgroundColor: Colors.blue,
        borderRadius: 10,
        paddingVertical: wp * 4 / 100,
        alignItems: 'center',
        alignSelf: 'center',
        width: '95%',
        position: 'absolute',
        bottom: 25
    },

    addButtonText: {
        color: Colors.white,
        fontSize: ResponsiveFont(18),
        fontFamily: Fonts.Bold,
    },
    card1: {
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        width: wp * 95 / 100,
    },
    ButtonContainer: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.light_blue2,
        justifyContent: 'center',
        alignItems: 'center',
        padding: (wp * 2) / 100,
        borderRadius: (wp * 2) / 100,
        // width:'5%'
    },
    DeleteButtonContainer: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.red,
        justifyContent: 'center',
        alignItems: 'center',
        padding: (wp * 2) / 100,
        borderRadius: (wp * 2) / 100,
        // width:'5%'
    },
    successModalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        height: '100%',
        width: '100%',
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 99,
    },

    successModal: {
        backgroundColor: Colors.white,
        padding: wp * 12 / 100,
        borderRadius: wp * 5 / 100,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: Colors.gray,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },

    successIcon: {
        width: wp * 12 / 100,
        height: wp * 12 / 100,
        marginBottom: wp * 3 / 100,
        resizeMode: 'contain',
    },

    successText: {
        fontSize: ResponsiveFont(16),
        fontFamily: Fonts.Bold,
        color: Colors.black,
    },
    header: {
        flex: 1,
    },
    header5: {
        position: 'relative',
        justifyContent: 'center'
    },
    backIconContainer: {
        position: 'absolute',
        left: 0,
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    backIcon: {
        width: wp * 5 / 100,
        height: wp * 5 / 100,
        resizeMode: 'contain',
    },
    centerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabName: {
        fontFamily: Fonts.Medium,
        fontSize: ResponsiveFont(22),
        color: Colors.white,
    },

});