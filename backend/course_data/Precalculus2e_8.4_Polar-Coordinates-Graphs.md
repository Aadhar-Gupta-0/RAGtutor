# Precalculus 2e, Section 8.4: Polar Coordinates: Graphs

Chapter 8: Further Applications of Trigonometry

In this section, you will:
- Test polar equations for symmetry.
- Graph polar equations by plotting points.

The planets move through space in elliptical, periodic orbits about the sun, as shown in the figure. They are in constant motion, so fixing an exact position of any planet is valid only for a moment. In other words, we can fix only a planet’s instantaneous position. This is one application of polar coordinates, represented as (r,θ).
 We interpret r as the distance from the center of the sun and θ as the planet’s angular bearing, or its direction from the center of the sun. In this section, we will focus on the polar system and the graphs that are generated directly from polar coordinates.

[Figure: Planets follow elliptical paths as they orbit around the Sun. (credit: modification of work by NASA/JPL-Caltech) Illustration of the solar system with the sun at the center and orbits of the planets Mercury, Venus, Earth, and Mars shown.]

## Testing Polar Equations for Symmetry

Just as a rectangular equation such as y = x^2 describes the relationship between x and y on a Cartesian grid, a polar equation describes a relationship between r and θ on a polar grid. Recall that the coordinate pair (r,θ) indicates that we move counterclockwise from the polar axis (positive x-axis) by an angle of θ, and extend a ray from the pole (origin) r units in the direction of θ. All points that satisfy the polar equation are on the graph.

Symmetry is a property that helps us recognize and plot the graph of any equation. If an equation has a graph that is symmetric with respect to an axis, it means that if we folded the graph in half over that axis, the portion of the graph on one side would coincide with the portion on the other side. By performing three tests, we will see how to apply the properties of symmetry to polar equations. Further, we will use symmetry (in addition to plotting key points, zeros, and maximums of r)
to determine the graph of a polar equation.

In the first test, we consider symmetry with respect to the line θ = π/2 (y-axis). We replace (r,θ) with (−r, − θ) to determine if the new equation is equivalent to the original equation. For example, suppose we are given the equation r = 2sin θ;

    r = 2sin θ; −r = 2sin(−θ) Replace (r,θ) with (−r,−θ).; −r = −2sin θ Identity: sin(−θ) = −sin θ.; r = 2sin θ Multiply both sides by −1.

This equation exhibits symmetry with respect to the line θ = π/2.

In the second test, we consider symmetry with respect to the polar axis ( x-axis). We replace (r,θ) with (r, − θ) or (− r,π − θ) to determine equivalency between the tested equation and the original. For example, suppose we are given the equation r = 1 − 2cos θ.

    r = 1 − 2cos θ; r = 1 − 2cos(−θ) Replace (r,θ) with (r,−θ).; r = 1 − 2cos θ Even/Odd identity

The graph of this equation exhibits symmetry with respect to the polar axis.

In the third test, we consider symmetry with respect to the pole (origin). We replace (r,θ) with (− r,θ) to determine if the tested equation is equivalent to the original equation. For example, suppose we are given the equation r = 2sin(3θ).

    r = 2sin(3θ); − r = 2sin(3θ)

The equation has failed the symmetry test, but that does not mean that it is not symmetric with respect to the pole. Passing one or more of the symmetry tests verifies that symmetry will be exhibited in a graph. However, failing the symmetry tests does not necessarily indicate that a graph will not be symmetric about the line θ = π/2, the polar axis, or the pole. In these instances, we can confirm that symmetry exists by plotting reflecting points across the apparent axis of symmetry or the pole. Testing for symmetry is a technique that simplifies the graphing of polar equations, but its application is not perfect.

**Symmetry Tests:**

A polar equation describes a curve on the polar grid. The graph of a polar equation can be evaluated for three types of symmetry, as shown in the figure.

[Figure: (a) A graph is symmetric with respect to the line θ = π/2 (y-axis) if replacing (r,θ) with (− r, − θ) yields an equivalent equation. (b) A graph is symmetric with respect to the polar axis (x-axis) if replacing (r,θ) with (r, − θ) or (−r,π−θ) yields an equivalent equation. (c) A graph is symmetric with respect to the pole (origin) if replacing (r,θ) with (−r,θ) yields an equivalent equation. 3 graphs side by side. (A) shows a ray extending into Q 1 and its symmetric version in Q 2. (B) shows a ray extending into Q 1 and its symmetric version in Q 4. (C) shows a ray extending into Q 1 and its symmetric version in Q 3. See caption for more information.]

**How To:**

Given a polar equation, test for symmetry.

1. Substitute the appropriate combination of components for (r,θ): (− r, − θ) for θ = π/2 symmetry; (r, − θ) for polar axis symmetry; and (− r,θ) for symmetry with respect to the pole.
2. If the resulting equations are equivalent in one or more of the tests, the graph produces the expected symmetry.

**Example 1.**

*Problem:*

Test the equation r = 2sin θ for symmetry.

*Solution:*

Test for each of the three types of symmetry.

1) Replacing (r,θ) with (− r, − θ) yields the same result. Thus, the graph is symmetric with respect to the line θ = π/2. | −r = 2sin(−θ); −r = −2sin θ Even-odd identity; r = 2sin θ Multiply by −1; Passed
2) Replacing θ with − θ does not yield the same equation. Therefore, the graph fails the test and may or may not be symmetric with respect to the polar axis. | r = 2sin(−θ); r = −2sin θ Even-odd identity; r = −2sin θ ≠ 2sin θ; Failed
3) Replacing r with –r changes the equation and fails the test. The graph may or may not be symmetric with respect to the pole. | −r = 2sin θ; r = −2sin θ ≠ 2sin θ; Failed

Using a graphing calculator, we can see that the equation r = 2sin θ is a circle centered at (0,1) with radius r = 1 and is indeed symmetric to the line θ = π/2. We can also see that the graph is not symmetric with the polar axis or the pole. See the figure.

[Figure: Graph of the given circle on the polar coordinate grid. Center is at (0,1), and it has radius 1.]

**Try It:**

*Problem:*

Test the equation for symmetry: r = − 2cos θ.

*Solution:*

The equation fails the symmetry test with respect to the line θ = π/2 and with respect to the pole. It passes the polar axis symmetry test.

## Graphing Polar Equations by Plotting Points

To graph in the rectangular coordinate system we construct a table of x and y values. To graph in the polar coordinate system we construct a table of θ and r values. We enter values of θ
into a polar equation and calculate r. However, using the properties of symmetry and finding key values of θ and r means fewer calculations will be needed.

### Finding Zeros and Maxima

To find the zeros of a polar equation, we solve for the values of θ that result in r = 0. Recall that, to find the zeros of polynomial functions, we set the equation equal to zero and then solve for x. We use the same process for polar equations. Set r = 0, and solve for θ.

For many of the forms we will encounter, the maximum value of a polar equation is found by substituting those values of θ into the equation that result in the maximum value of the trigonometric functions. Consider r = 5cos θ; the maximum distance between the curve and the pole is 5 units. The maximum value of the cosine function is 1 when θ = 0, so our polar equation is 5cos θ, and the value θ = 0 will yield the maximum |r|.

Similarly, the maximum value of the sine function is 1 when θ = π/2, and if our polar equation is r = 5sin θ, the value θ = π/2 will yield the maximum |r|. We may find additional information by calculating values of r when θ = 0. These points would be polar axis intercepts, which may be helpful in drawing the graph and identifying the curve of a polar equation.

**Example 2.**

*Problem:*

Using the equation in , find the zeros and maximum |r| and, if necessary, the polar axis intercepts of r = 2sin θ.

*Solution:*

To find the zeros, set r equal to zero and solve for θ.

    2sin θ = 0; sin θ = 0; θ = sin^(− 1)0; θ = nπ where n is an integer

Substitute any one of the θ values into the equation. We will use 0.

    r = 2sin(0); r = 0

The points (0,0) and (0, ± nπ) are the zeros of the equation. They all coincide, so only one point is visible on the graph. This point is also the only polar axis intercept.

To find the maximum value of the equation, look at the maximum value of the trigonometric function sin θ, which occurs when θ = π/2 ± 2kπ resulting in sin(π/2) = 1. Substitute π/2 for θ.

    r = 2sin(π/2); r = 2(1); r = 2

The point (2,π/2) will be the maximum value on the graph. Let’s plot a few more points to verify the graph of a circle. See the table and the figure.

θ | r = 2sin θ | r
0 | r = 2sin(0) = 0 | 0
π/6 | r = 2sin(π/6) = 1 | 1
π/3 | r = 2sin(π/3) ≈ 1.73 | 1.73
π/2 | r = 2sin(π/2) = 2 | 2
2π/3 | r = 2sin(2π/3) ≈ 1.73 | 1.73
5π/6 | r = 2sin(5π/6) = 1 | 1
π | r = 2sin(π) = 0 | 0

[Figure: Graph of circle on the polar coordinate grid. The center is at (0,1), and it has radius 1. Six points along the circumference are marked: (0,0), (1, pi/6), (1.3, pi/3), (2, pi/2), (1.73, 2pi/3), and (1, 5pi/6).]

**Try It:**

*Problem:*

Without converting to Cartesian coordinates, test the given equation for symmetry and find the zeros and maximum values of |r|: r = 3cos θ.

*Solution:*

Tests will reveal symmetry about the polar axis. The zero is (0,π/2), and the maximum value is (3,0).

### Investigating Circles

Now we have seen the equation of a circle in the polar coordinate system. In the last two examples, the same equation was used to illustrate the properties of symmetry and demonstrate how to find the zeros, maximum values, and plotted points that produced the graphs. However, the circle is only one of many shapes in the set of polar curves.

There are five classic polar curves: cardioids, limaҫons, lemniscates, rose curves, and Archimedes’ spirals. We will briefly touch on the polar formulas for the circle before moving on to the classic curves and their variations.

**Formulas for the Equation of a Circle:**

Some of the formulas that produce the graph of a circle in polar coordinates are given by r = acos θ and r = asin θ, where a is the diameter of the circle or the distance from the pole to the farthest point on the circumference. The radius is (|a|)/2, or one-half the diameter. For r = acos θ, the center is (a/2,0). For r = asin θ, the center is (a/2,π/2). the figure shows the graphs of these four circles.

[Figure: Four graphs side by side. All have radius absolute value of a / 2. First is r=acos(theta), a>0. The center is at (a/2,0). Second is r=acos(theta), a<0. The center is at (a/2,0).  Third is r=asin(theta), a>0. The center is at (a/2, pi). Fourth is r=asin(theta), a<0. The center is at (a/2, pi).]

**Example 3.**

*Problem:*

Sketch the graph of r = 4cos θ.

*Solution:*

First, testing the equation for symmetry, we find that the graph is symmetric about the polar axis. Next, we find the zeros and maximum |r| for r = 4cos θ. First, set r = 0, and solve for θ. Thus, a zero occurs at θ = π/2 ± kπ. A key point to plot is (0, ​ ​ π/2) .

To find the maximum value of r, note that the maximum value of the cosine function is 1 when θ = 0 ± 2kπ. Substitute θ = 0 into the equation:

    r = 4cos θ; r = 4cos(0); r = 4(1) = 4

The maximum value of the equation is 4. A key point to plot is (4, 0).

As r = 4cos θ is symmetric with respect to the polar axis, we only need to calculate r-values for θ over the interval [0, π]. Points in the upper quadrant can then be reflected to the lower quadrant. Make a table of values similar to the table. The graph is shown in the figure.

θ | 0 | π/6 | π/4 | π/3 | π/2 | 2π/3 | 3π/4 | 5π/6 | π
r | 4 | 3.46 | 2.83 | 2 | 0 | −2 | −2.83 | −3.46 | −4

[Figure: Graph of 4=4cos(theta) in polar coordinates. Points (0, pi/2), (-2, 2pi/3), (4,0), and (2, pi/3) are marked on the circumference.]

### Investigating Cardioids

While translating from polar coordinates to Cartesian coordinates may seem simpler in some instances, graphing the classic curves is actually less complicated in the polar system. The next curve is called a cardioid, as it resembles a heart. This shape is often included with the family of curves called limaçons, but here we will discuss the cardioid on its own.

**Formulas for a Cardioid:**

The formulas that produce the graphs of a cardioid are given by r = a ± bcos θ and r = a ± bsin θ where a > 0, b > 0, and a/b = 1. The cardioid graph passes through the pole, as we can see in the figure.

[Figure: Graph of four cardioids. (A) is r = a + bcos(theta). Cardioid extending to the right. (B) is r=a-bcos(theta). Cardioid extending to the left. (C) is r=a+bsin(theta). Cardioid extending up. (D) is r=a-bsin(theta). Cardioid extending down.]

**How To:**

Given the polar equation of a cardioid, sketch its graph.

1. Check equation for the three types of symmetry.
2. Find the zeros. Set r = 0.
3. Find the maximum value of the equation according to the maximum value of the trigonometric expression.
4. Make a table of values for r and θ.
5. Plot the points and sketch the graph.

**Example 4.**

*Problem:*

Sketch the graph of r = 2 + 2cos θ.

*Solution:*

First, testing the equation for symmetry, we find that the graph of this equation will be symmetric about the polar axis. Next, we find the zeros and maximums. Setting r = 0, we have θ = π + 2kπ. The zero of the equation is located at (0,π). The graph passes through this point.

The maximum value of r = 2 + 2cos θ occurs when cos θ is a maximum, which is when cos θ = 1 or when θ = 0. Substitute θ = 0 into the equation, and solve for r.

    r = 2 + 2cos(0); r = 2 + 2(1) = 4

The point (4,0) is the maximum value on the graph.

We found that the polar equation is symmetric with respect to the polar axis, but as it extends to all four quadrants, we need to plot values over the interval [0, π]. The upper portion of the graph is then reflected over the polar axis. Next, we make a table of values, as in the table, and then we plot the points and draw the graph. See the figure.

θ | 0 | π/4 | π/2 | 2π/3 | π
r | 4 | 3.41 | 2 | 1 | 0

[Figure: Graph of r=2+2cos(theta). Cardioid extending to the right. Points on the edge (0,pi), (4,0),(3.4, pi/4), (2,pi/2), and (1, 2pi/3) are shown.]

### Investigating Limaçons

The word limaçon is Old French for “snail,” a name that describes the shape of the graph. As mentioned earlier, the cardioid is a member of the limaçon family, and we can see the similarities in the graphs. The other images in this category include the one-loop limaçon and the two-loop (or inner-loop) limaçon. One-loop limaçons are sometimes referred to as dimpled limaçons when 1 < a/b < 2 and convex limaçons when a/b ≥ 2.

**Formulas for One-Loop Limaçons:**

The formulas that produce the graph of a dimpled one-loop limaçon are given by r = a ± bcos θ and r = a ± bsin θ where a > 0, b > 0, and 1< a/b < 2. All four graphs are shown in the figure.

[Figure: Dimpled limaçons Four dimpled limaçons side by side. (A) is r=a+bcos(theta). Extending to the right. (B) is r=a-bcos(theta). Extending to the left. (C) is r=a+bsin(theta). Extending up. (D) is r=a-bsin(theta). Extending down.]

**How To:**

Given a polar equation for a one-loop limaçon, sketch the graph.

1. Test the equation for symmetry. Remember that failing a symmetry test does not mean that the shape will not exhibit symmetry. Often the symmetry may reveal itself when the points are plotted.
2. Find the zeros.
3. Find the maximum values according to the trigonometric expression.
4. Make a table.
5. Plot the points and sketch the graph.

**Example 5.**

*Problem:*

Graph the equation r = 4 − 3sin θ.

*Solution:*

First, testing the equation for symmetry, we find that it fails all three symmetry tests, meaning that the graph may or may not exhibit symmetry, so we cannot use the symmetry to help us graph it. However, this equation has a graph that clearly displays symmetry with respect to the line θ = π/2, yet it fails all the three symmetry tests. A graphing calculator will immediately illustrate the graph’s reflective quality.

Next, we find the zeros and maximum, and plot the reflecting points to verify any symmetry. Setting r = 0 results in θ being undefined. What does this mean? How could θ be undefined? The angle θ is undefined for any value of sin θ > 1. Therefore, θ is undefined because there is no value of θ for which sin θ > 1. Consequently, the graph does not pass through the pole. Perhaps the graph does cross the polar axis, but not at the pole. We can investigate other intercepts by calculating r when θ = 0.

    r(0) = 4 − 3sin(0); r = 4 − 3 ⋅ 0 = 4

So, there is at least one polar axis intercept at (4,0).

Next, as the maximum value of the sine function is 1 when θ = π/2, we will substitute θ = π/2
into the equation and solve for r. Thus, r = 1.

Make a table of the coordinates similar to the table.

θ | 0 | π/6 | π/3 | π/2 | 2π/3 | 5π/6 | π | 7π/6 | 4π/3 | 3π/2 | 5π/3 | 11π/6 | 2π
r | 4 | 2.5 | 1.4 | 1 | 1.4 | 2.5 | 4 | 5.5 | 6.6 | 7 | 6.6 | 5.5 | 4

The graph is shown in the figure.

[Figure: One-loop limaçon Graph of the limaçon r=4-3sin(theta). Extending down. Points on the edge are shown: (1,pi/2), (4,0), (4,pi), and (7, 3pi/2).]

This is an example of a curve for which making a table of values is critical to producing an accurate graph. The symmetry tests fail; the zero is undefined. While it may be apparent that an equation involving sin θ is likely symmetric with respect to the line θ = π/2, evaluating more points helps to verify that the graph is correct.

**Try It:**

*Problem:*

Sketch the graph of r = 3 − 2cos θ.

*Solution:*

[Figure: Graph of the limaçon r=3-2cos(theta). Extending to the left.]

Another type of limaçon, the inner-loop limaçon, is named for the loop formed inside the general limaçon shape. It was discovered by the German artist Albrecht Dürer(1471-1528), who revealed a method for drawing the inner-loop limaçon in his 1525 book Underweysung der Messing. A century later, the father of mathematician Blaise Pascal, Étienne Pascal(1588-1651), rediscovered it.

**Formulas for Inner-Loop Limaçons:**

The formulas that generate the inner-loop limaçons are given by r = a ± bcos θ and r = a ± bsin θ where a > 0, b > 0, and a < b. The graph of the inner-loop limaçon passes through the pole twice: once for the outer loop, and once for the inner loop. See the figure for the graphs.

[Figure: Graph of four inner loop limaçons side by side. (A) is r=a+bcos(theta),a<b. Extended to the right. (B) is a-bcos(theta), a<b. Extends to the left. (C) is r=a+bsin(theta), a<b. Extends up. (D) is r=a-bsin(theta), a<b. Extends down.]

**Example 6.**

*Problem:*

Sketch the graph of r = 2 + 5 cos θ.

*Solution:*

Testing for symmetry, we find that the graph of the equation is symmetric about the polar axis. Next, finding the zeros reveals that when r = 0, θ = 1.98.
The maximum |r| is found when cos θ = 1 or when θ = 0. Thus, the maximum is found at the point (7, 0).

Even though we have found symmetry, the zero, and the maximum, plotting more points will help to define the shape, and then a pattern will emerge.

See the table.

θ | 0 | π/6 | π/3 | π/2 | 2π/3 | 5π/6 | π | 7π/6 | 4π/3 | 3π/2 | 5π/3 | 11π/6 | 2π
r | 7 | 6.3 | 4.5 | 2 | −0.5 | −2.3 | −3 | −2.3 | −0.5 | 2 | 4.5 | 6.3 | 7

As expected, the values begin to repeat after θ = π. The graph is shown in the figure.

[Figure: Inner-loop limaçon Graph of inner loop limaçon r=2+5cos(theta). Extends to the right. Points on edge plotted are (7,0), (4.5, pi/3), (2, pi/2), and (-3, pi).]

### Investigating Lemniscates

The lemniscate is a polar curve resembling the infinity symbol ∞ or a figure 8. Centered at the pole, a lemniscate is symmetrical by definition.

**Formulas for Lemniscates:**

The formulas that generate the graph of a lemniscate are given by r^2 = a^2cos 2θ and r^2 = a^2sin 2θ where a ≠ 0. The formula r^2 = a^2sin 2θ is symmetric with respect to the pole. The formula r^2 = a^2cos 2θ is symmetric with respect to the pole, the line θ = π/2, and the polar axis. See the figure for the graphs.

[Figure: Four graphs of lemniscates side by side. (A) is r^2 = a^2 * cos(2theta). Horizonatal figure eight, on x-axis. (B) is r^2 = - a^2 * cos(2theta). Vertical figure eight, on y axis. (C) is r^2 = a^2 * sin(2theta). Diagonal figure eight on line y=x. (D) is r^2 = -a^2 *sin(2theta). Diagonal figure eight on line y=-x.]

**Example 7.**

*Problem:*

Sketch the graph of r^2 = 4cos 2θ.

*Solution:*

The equation exhibits symmetry with respect to the line θ = π/2, the polar axis, and the pole.

Let’s find the zeros. It should be routine by now, but we will approach this equation a little differently by making the substitution u = 2θ.

    0 = 4cos 2θ; 0 = 4cos u; 0 = cos u; cos^(− 1)0 = π/2; u = π/2 Substitute 2θ back in for u.; 2θ = π/2; θ = π/4

So, the point (0,π/4) is a zero of the equation.

Now let’s find the maximum value. Since the maximum of cos u = 1 when u = 0, the maximum cos 2θ = 1 when 2θ = 0. Thus,

    r^2 = 4cos(0); r^2 = 4(1) = 4; r = ± sqrt(4) ± 2

We have a maximum at (2, 0). Since this graph is symmetric with respect to the pole, the line θ = π/2, and the polar axis, we only need to plot points in the first quadrant.

Make a table similar to the table.

θ | 0 | π/6 | π/4
r | ± 2 | ± sqrt(2) | 0

Plot the points on the graph, such as the one shown in the figure.

[Figure: Lemniscate Graph of r^2 = 4cos(2theta). Horizontal lemniscate, along x-axis. Points on edge plotted are (2,0), (rad2, pi/6), (rad2 7pi/6).]

Making a substitution such as u = 2θ is a common practice in mathematics because it can make calculations simpler. However, we must not forget to replace the substitution term with the original term at the end, and then solve for the unknown.

Some of the points on this graph may not show up using the Trace function on the TI-84 graphing calculator, and the calculator table may show an error for these same points of r. This is because there are no real square roots for these values of θ. In other words, the corresponding r-values of sqrt(4cos(2θ))
are complex numbers because there is a negative number under the radical.

### Investigating Rose Curves

The next type of polar equation produces a petal-like shape called a rose curve. Although the graphs look complex, a simple polar equation generates the pattern.

**Rose Curves:**

The formulas that generate the graph of a rose curve are given by r = acos nθ and r = asin nθ where a ≠ 0. If n is even, the curve has 2n petals. If n is odd, the curve has n petals. See the figure.

[Figure: Graph of two rose curves side by side. (A) is r=acos(ntheta), where n is even. Eight petals extending from origin, equally spaced. (B) is r=asin(ntheta) where n is odd. Three petals extending from the origin, equally spaced.]

**Example 8.**

*Problem:*

Sketch the graph of r = 2cos 4θ.

*Solution:*

Testing for symmetry, we find again that the symmetry tests do not tell the whole story. The graph is not only symmetric with respect to the polar axis, but also with respect to the line θ = π/2 and the pole.

Now we will find the zeros. First make the substitution u = 4θ.

    0 = 2cos 4θ; 0 = cos 4θ; 0 = cos u; cos^(− 1)0 = u; u = π/2; 4θ = π/2; θ = π/8

The zero is θ = π/8. The point (0,π/8) is on the curve.

Next, we find the maximum |r|. We know that the maximum value of cos u = 1 when θ = 0. Thus,

    r = 2cos(4 ⋅ 0); r = 2cos(0); r = 2(1) = 2

The point (2,0) is on the curve.

The graph of the rose curve has unique properties, which are revealed in the table.

θ | 0 | π/8 | π/4 | 3π/8 | π/2 | 5π/8 | 3π/4
r | 2 | 0 | −2 | 0 | 2 | 0 | −2

As r = 0 when θ = π/8, it makes sense to divide values in the table by π/8 units. A definite pattern emerges. Look at the range of r-values: 2, 0, −2, 0, 2, 0, −2, and so on. This represents the development of the curve one petal at a time. Starting at r = 0, each petal extends out a distance of r = 2, and then turns back to zero 2n times for a total of eight petals. See the graph in the figure.

[Figure: Rose curve, n even Sketch of rose curve r=2*cos(4 theta). Goes out distance of 2 for each petal 2n times (here 2*4=8 times).]

When these curves are drawn, it is best to plot the points in order, as in the the table. This allows us to see how the graph hits a maximum (the tip of a petal), loops back crossing the pole, hits the opposite maximum, and loops back to the pole. The action is continuous until all the petals are drawn.

**Try It:**

*Problem:*

Sketch the graph of r = 4sin(2θ).

*Solution:*

The graph is a rose curve, n even

**Example 9.**

*Problem:*

Sketch the graph of r = 2sin(5θ).

*Solution:*

The graph of the equation shows symmetry with respect to the line θ = π/2. Next, find the zeros and maximum. We will want to make the substitution u = 5θ.

    0 = 2sin(5θ); 0 = sin u; sin^(− 1)0 = 0; u = 0; 5θ = 0; θ = 0

The maximum value is calculated at the angle where sin θ is a maximum. Therefore,

    r = 2sin(5 ⋅ π/2); r = 2(1) = 2

Thus, the maximum value of the polar equation is 2. This is the length of each petal. As the curve for n odd yields the same number of petals as n, there will be five petals on the graph. See the figure.

[Figure: Rose curve, n odd Graph of rose curve r=2sin(5theta). Five petals equally spaced around origin. Point (2, pi/2) on edge is marked.]

Create a table of values similar to the table.

θ | 0 | π/6 | π/3 | π/2 | 2π/3 | 5π/6 | π
r | 0 | 1 | −1.73 | 2 | −1.73 | 1 | 0

**Try It:**

*Problem:*

Sketch the graph of r = 3cos(3θ).

*Solution:*

[Figure: Graph of rose curve r=3cos(3theta). Three petals equally spaced from origin.]

Rose curve, n odd

### Investigating the Archimedes’ Spiral

The final polar equation we will discuss is the Archimedes’ spiral, named for its discoverer, the Greek mathematician Archimedes (c. 287 BCE-c. 212 BCE), who is credited with numerous discoveries in the fields of geometry and mechanics.

**Archimedes’ Spiral:**

The formula that generates the graph of the Archimedes’ spiral is given by r = θ
for θ ≥ 0. As θ increases, r
increases at a constant rate in an ever-widening, never-ending, spiraling path. See the figure.

[Figure: Two graphs side by side of Archimedes' spiral. (A) is r= theta, [0, 2pi]. (B) is r=theta, [0, 4pi]. Both start at origin and spiral out counterclockwise. The second has two spirals out while the first has one.]

**How To:**

Given an Archimedes’ spiral over [0,2π], sketch the graph.

1. Make a table of values for r and θ over the given domain.
2. Plot the points and sketch the graph.

**Example 10.**

*Problem:*

Sketch the graph of r = θ over [0,2π].

*Solution:*

As r is equal to θ, the plot of the Archimedes’ spiral begins at the pole at the point (0, 0). While the graph hints of symmetry, there is no formal symmetry with regard to passing the symmetry tests. Further, there is no maximum value, unless the domain is restricted.

Create a table such as the table.

θ | π/4 | π/2 | π | 3π/2 | 7π/4 | 2π
r | 0.785 | 1.57 | 3.14 | 4.71 | 5.50 | 6.28

Notice that the r-values are just the decimal form of the angle measured in radians. We can see them on a graph in the figure.

[Figure: Archimedes’ spiral Graph of Archimedes' spiral r=theta over [0,2pi]. Starts at origin and spirals out in one loop counterclockwise. Points (pi/4, pi/4), (pi/2,pi/2), (pi,pi), (5pi/4, 5pi/4), (7pi/4, pi/4), and (2pi, 2pi) are marked.]

The domain of this polar curve is [0,2π]. In general, however, the domain of this function is (− ∞,∞). Graphing the equation of the Archimedes’ spiral is rather simple, although the image makes it seem like it would be complex.

**Try It:**

*Problem:*

Sketch the graph of r = − θ over the interval [0,4π].

*Solution:*

[Figure: A dark blue spiral curve is plotted on a polar coordinate grid with concentric circles and radial lines. The curve starts near the origin and expands outwards, resembling an Archimedean spiral. The grid includes labeled axes from -15 to 15, with concentric circles indicating radii at intervals of 5, up to a maximum radius of 15.]

## Summary of Curves

We have explored a number of seemingly complex polar curves in this section. the figure and the figure summarize the graphs and equations for each of these curves.

[Figure: Four graphs side by side - a summary. (A) is a circle: r=asin(theta) or r=acos(theta). (B) is a cardioid: r= a + or - bcos(theta), or r = a + or - b sin(theta). a>0, b>0, a/b=1. (C) is one-loop limaçons. r= a + or - bcos(theta), or r= a + or - bsin(theta). a>0, b>0, 1<a/b<2. (D) is inner-loop limaçons. R = a + or - bcos(theta), or r = a + or - bsin(theta). A>0, b>0, a<b.]

[Figure: Four graphs side by side - a summary. (A) is lemniscates. R^2 = a^2cos(2theta), or r^2=a^2sin(2theta). a is not equal to 0. (B) is a rsose curve (n even). R = acos(ntheta), or r=asin(ntheta). N is even, and there are 2n petals. (C) is a rose curve (n odd). R = acos(ntheta), or r=asin(theta). N is odd, and there are n petals. (D) is an Archimedes's spiral. R=theta, and theta >=0.]

## Key Concepts

- It is easier to graph polar equations if we can test the equations for symmetry with respect to the line θ = π/2, the polar axis, or the pole.
- There are three symmetry tests that indicate whether the graph of a polar equation will exhibit symmetry. If an equation fails a symmetry test, the graph may or may not exhibit symmetry. See .
- Polar equations may be graphed by making a table of values for θ and r.
- The maximum value of a polar equation is found by substituting the value θ that leads to the maximum value of the trigonometric expression.
- The zeros of a polar equation are found by setting r = 0 and solving for θ. See .
- Some formulas that produce the graph of a circle in polar coordinates are given by r = acos θ and r = asin θ. See .
- The formulas that produce the graphs of a cardioid are given by r = a ± bcos θ and r = a ± bsin θ, for a > 0, b > 0, and a/b = 1. See .
- The formulas that produce the graphs of a one-loop limaçon are given by r = a ± bcos θ and r = a ± bsin θ for 1 < a/b < 2. See .
- The formulas that produce the graphs of an inner-loop limaçon are given by r = a ± bcos θ and r = a ± bsin θ for a > 0, b > 0,
and a < b.
See .
- The formulas that produce the graphs of a lemniscates are given by r^2 = a^2cos 2θ and r^2 = a^2sin 2θ, where a ≠ 0. See .
- The formulas that produce the graphs of rose curves are given by r = acos nθ and r = asin nθ, where a ≠ 0; if n is even, there are 2n petals, and if n is odd, there are n petals. See and .
- The formula that produces the graph of an Archimedes’ spiral is given by r = θ, θ ≥ 0. See .
