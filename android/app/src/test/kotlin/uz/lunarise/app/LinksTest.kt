package uz.lunarise.app

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LinksTest {
    @Test fun phonesAreNarrowerThan600dp() {
        assertTrue(Links.isPhone(360))
        assertTrue(Links.isPhone(599))
        assertFalse(Links.isPhone(600))
        assertFalse(Links.isPhone(800))
    }

    @Test fun unknownWidthIsNotTreatedAsPhone() {
        // Configuration.SMALLEST_SCREEN_WIDTH_DP_UNDEFINED is 0: let the screen turn freely
        assertFalse(Links.isPhone(0))
    }
}
